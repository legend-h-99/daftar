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
// Metro 0.87 parses image sizes itself (src/lib/imageSize.js) and no longer
// depends on image-size. Resolve image-size only when Metro declares it, so a
// stray copy outside the workspace is never the one under test.
const metroPkg = metro('./package.json');
const imagePath = metroPkg.dependencies?.['image-size'] ? metro.resolve('image-size') : null;
const metroImageSize = metro.resolve('./src/lib/imageSize.js');

// expo-router 58 bundles its own navigation and no longer installs
// @react-navigation/native or query-string. Check the parser only when present.
function resolveQueryString() {
  try {
    const navigation = createRequire(router.resolve('@react-navigation/native/package.json'));
    const core = createRequire(navigation.resolve('@react-navigation/core/package.json'));
    return core.resolve('query-string');
  } catch {
    return null;
  }
}
const queryPath = resolveQueryString();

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

test('malformed zero-length image containers cannot hang the parser', (t) => {
  if (!imagePath) return t.skip('Metro no longer depends on image-size');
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

test('navigation parses Arabic links and bounded malformed percent input', (t) => {
  if (!queryPath) return t.skip('expo-router no longer depends on query-string');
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

test("Metro's own image parser rejects malformed headers without hanging", () => {
  const result = spawnSync(process.execPath, ['-e', `
    const { getImageDimensions } = require(process.argv[1]);
    const inputs = [
      ['jpg', Buffer.from('ffd8ffe00000', 'hex')],
      ['jpg', Buffer.concat([Buffer.from('ffd8', 'hex'), Buffer.alloc(64, 0xff)])],
      ['png', Buffer.from('89504e470d0a1a0a', 'hex')],
      ['gif', Buffer.from('474946', 'hex')],
      ['bmp', Buffer.from('424d', 'hex')],
    ];
    for (const [type, input] of inputs) { try { getImageDimensions(type, input, 'x.' + type); } catch {} }
  `, metroImageSize], { timeout: 3000, encoding: 'utf8' });
  assert.equal(result.error, undefined);
  assert.equal(result.status, 0, result.stderr);
});

const { mkdtemp, mkdir, writeFile, rm, access } = require('node:fs/promises');
const os = require('node:os');
const expo = createRequire(mobile.resolve('expo/package.json'));
const expoCli = createRequire(expo.resolve('@expo/cli/package.json'));

// Expo SDK 58 and React Native 0.88 dropped some of these consumers. Resolve a
// dependency only when its consumer declares it, so a stray copy higher up the
// directory tree is never the one under test.
function declared(requireFrom, name) {
  const pkg = requireFrom('./package.json');
  return pkg.dependencies?.[name] || pkg.optionalDependencies?.[name] ? requireFrom(name) : null;
}
function cliFile(relative) {
  const file = path.join(path.dirname(expo.resolve('@expo/cli/package.json')), relative);
  try { return expoCli(file); } catch { return null; }
}

// Exercise real consumers after the major transitive upgrades, rather than
// asserting only version numbers that an audit already checks.
test('Expo archive creation and extraction preserve Arabic file contents', async (t) => {
  const tar = declared(expoCli, 'tar');
  if (!tar) return t.skip('@expo/cli no longer depends on tar');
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
  const glob = cliFile('build/src/utils/glob.js');
  if (!glob) return t.skip('@expo/cli no longer ships its glob helpers');
  const { everyMatchAsync, anyMatchAsync } = glob;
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

function resolveEdgeLauncher() {
  const middleware = createRequire(cli.resolve('@react-native/dev-middleware/package.json'));
  return declared(middleware, 'chromium-edge-launcher');
}

test('React Native browser launcher removes only its literal temporary directory', async (t) => {
  const edgeLauncher = resolveEdgeLauncher();
  if (!edgeLauncher) return t.skip('React Native no longer depends on chromium-edge-launcher');
  const { Launcher } = edgeLauncher;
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
