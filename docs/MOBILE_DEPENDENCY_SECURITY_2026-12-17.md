# Mobile dependency security — 2026-12-17

The Expo 53 / React Native 0.79 application remains on its existing SDK. The production dependency graph for `apps/mobile` has no reported advisories after the updates. The workspace audit has no high or critical findings; eight moderate findings remain in the separate web/API graphs.

## Dependency changes

- Update `cross-spawn`, all three `ws` major lines, `postcss`, `brace-expansion`, `node-forge`, `semver`, and `terser` to patched releases.
- Use `tar` 8.1.9 for the old 7.x requests. Mobile tooling now explicitly requires Node 22 or later, matching CI. Archive creation and extraction are exercised in the compatibility tests.
- Use modern `glob` and `minimatch` releases in Expo and React Native tooling. Upgrade the legacy `test-exclude` 6 consumer to 7 so it uses the supported promise-based glob API. Test Expo's real glob helpers, including the absolute-ignore regression in a directory containing braces.
- Resolve Xcode's `uuid` to 11.1.1, retaining CommonJS support. Test actual Xcode project ID generation.
- Patch `chromium-edge-launcher` 0.2.0 to use Node's `fs.rm` for literal profile-directory cleanup and remove its obsolete `rimraf` dependency. The latest launcher is ESM, while this React Native middleware requires CommonJS. Test that cleanup removes only the owned literal directory and preserves a user-supplied profile.
- Remove the `picomatch` ignore and exception record. [GHSA-fc5q-39xc-vjpf](https://github.com/advisories/GHSA-fc5q-39xc-vjpf) was withdrawn on 2026-11-18 because it was not a security issue. Keep the exception validation workflow active.
- Declare the missing optional `@types/react` peer for `@expo/vector-icons` 14.1.0. This binds its declarations to the mobile app’s React 19.0 types instead of whichever React types pnpm hoists for the web workspace. The clean Linux CI install exposed this mismatch after the audit gate passed.
- Clear the existing eight mobile ESLint warnings: unused imports, duplicate imports, array type notation, and the Axios factory import.

## Validation

- `pnpm audit --prod --audit-level high`
- Inspect `pnpm audit --prod --json` findings whose paths start with `apps__mobile>`: zero advisories at any severity.
- `node --test tests/security/check-audit-exceptions.test.mjs`
- `node tests/security/check-audit-exceptions.mjs`: no exceptions.
- `node --test apps/mobile/test/dependency-security.test.cjs`: seven passing compatibility tests.
- `pnpm --filter @daftar/mobile exec eslint . --max-warnings 0`
- `pnpm --filter @daftar/mobile type-check`
- `CI=true pnpm --filter @daftar/mobile exec expo export --platform ios --platform android --output-dir dist-security --max-workers 2`
- Shared dependency regression checks: web unit tests and TypeScript.

Hermes export validates bundling for both platforms; it does not replace native compilation or device testing. No app-store release or production deployment is part of this change.
