const test = require('node:test');
const assert = require('node:assert/strict');
const { createRequire } = require('node:module');
const { readFile } = require('node:fs/promises');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

const mobile = createRequire(path.resolve(__dirname, '../package.json'));
const rn = createRequire(mobile.resolve('react-native/package.json'));
const cli = createRequire(rn.resolve('@react-native/community-cli-plugin/package.json'));
const metro = createRequire(cli.resolve('metro/package.json'));
const router = createRequire(mobile.resolve('expo-router/package.json'));
const navigation = createRequire(router.resolve('@react-navigation/native/package.json'));
const core = createRequire(navigation.resolve('@react-navigation/core/package.json'));
const imagePath = metro.resolve('image-size');
const queryPath = core.resolve('query-string');

test('Metro reads image dimensions from both buffers and asset paths', async () => {
  const { getAssetData, getAssetSize } = metro('./src/Assets.js');
  const file = path.resolve(__dirname, '../assets/icon.png');
  const buffer = await readFile(file);
  const size = getAssetSize('png', buffer, file);
  assert(size.width > 0 && size.height > 0);
  const data = await getAssetData(file, 'assets/icon.png', [], 'ios', '/assets');
  assert.equal(data.width, size.width);
  assert.equal(data.height, size.height);
});

test('malformed zero-length image containers cannot hang the parser', () => {
  const result = spawnSync(process.execPath, ['-e', `
    const {imageSize} = require(process.argv[1]);
    const icns = Buffer.alloc(16); icns.write('icns');
    icns.writeUInt32BE(16,4); icns.write('icp4',8);
    const jxl = Buffer.from('0000000c4a584c200d0a870a00000000667479706a786c20','hex');
    for (const input of [icns,jxl]) { try { imageSize(input); } catch {} }
  `, imagePath], { timeout: 3000, encoding: 'utf8' });
  assert.equal(result.error, undefined);
  assert.equal(result.status, 0, result.stderr);
});

test('navigation parses Arabic links and bounded malformed percent input', () => {
  const result = spawnSync(process.execPath, ['-e', `
    const assert = require('node:assert/strict');
    const query = require(process.argv[1]);
    assert.equal(query.parse('name=%D8%AF%D9%81%D8%AA%D8%B1').name,'دفتر');
    assert.equal(query.parse('q=a+b').q,'a b');
    assert.equal(typeof query.parse('q='+('%E0%A4%A'+'%41').repeat(10000)).q,'string');
  `, queryPath], { timeout: 5000, encoding: 'utf8' });
  assert.equal(result.error, undefined);
  assert.equal(result.status, 0, result.stderr);
});

const { mkdtemp, mkdir, writeFile, rm, access } = require('node:fs/promises');
const os = require('node:os');
const expo = createRequire(mobile.resolve('expo/package.json'));
const expoCli = createRequire(expo.resolve('@expo/cli/package.json'));

// Exercise real consumers after the major transitive upgrades, rather than
// asserting only version numbers that an audit already checks.
test('Expo archive creation and extraction preserve Arabic file contents', async (t) => {
  const tar = expoCli('tar');
  const dir = await mkdtemp(path.join(os.tmpdir(), 'daftar-tar-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await mkdir(path.join(dir, 'source'));
  await mkdir(path.join(dir, 'output'));
  await writeFile(path.join(dir, 'source', 'بيانات.txt'), 'دفتر');
  await tar.create({ cwd: path.join(dir, 'source'), file: path.join(dir, 'data.tar') }, ['بيانات.txt']);
  await tar.extract({ cwd: path.join(dir, 'output'), file: path.join(dir, 'data.tar') });
  assert.equal(await readFile(path.join(dir, 'output', 'بيانات.txt'), 'utf8'), 'دفتر');
});

test('Expo glob helpers find routes and honor absolute ignores in brace paths', async (t) => {
  const cliRoot = path.dirname(expo.resolve('@expo/cli/package.json'));
  const { everyMatchAsync, anyMatchAsync } = expoCli(path.join(cliRoot, 'build/src/utils/glob.js'));
  const dir = await mkdtemp(path.join(os.tmpdir(), 'daftar-glob-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const cwd = path.join(dir, 'root{7,8}');
  await mkdir(cwd);
  await writeFile(path.join(cwd, 'route.tsx'), 'export default null;');
  await writeFile(path.join(cwd, 'secret.tsx'), 'private');
  const options = { cwd, root: cwd, ignore: ['/secret.tsx'], nodir: true };
  assert.deepEqual(await everyMatchAsync('*.tsx', options), ['route.tsx']);
  assert.deepEqual(await anyMatchAsync('*.tsx', options), ['route.tsx']);
});

test('Xcode still creates unique 24-character project IDs with CommonJS uuid', () => {
  const plugins = createRequire(expo.resolve('@expo/config-plugins/package.json'));
  const xcode = plugins('xcode');
  const project = xcode.project('test.pbxproj');
  project.hash = { project: { objects: {} } };
  const ids = Array.from({ length: 100 }, () => project.generateUuid());
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^[A-F0-9]{24}$/);
});

test('React Native browser launcher removes only its literal temporary directory', async (t) => {
  const middleware = createRequire(cli.resolve('@react-native/dev-middleware/package.json'));
  const { Launcher } = middleware('chromium-edge-launcher');
  const dir = await mkdtemp(path.join(os.tmpdir(), 'daftar-edge-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const literal = path.join(dir, 'profile[1]');
  const sibling = path.join(dir, 'profile1');
  await mkdir(literal);
  await mkdir(sibling);
  await writeFile(path.join(literal, 'nested.txt'), 'temporary');
  const launcher = new Launcher();
  launcher.userDataDir = literal;
  await launcher.destroyTmp();
  await assert.rejects(access(literal), { code: 'ENOENT' });
  await access(sibling);
  const supplied = new Launcher({ userDataDir: sibling });
  supplied.userDataDir = sibling;
  await supplied.destroyTmp();
  await access(sibling);
});
