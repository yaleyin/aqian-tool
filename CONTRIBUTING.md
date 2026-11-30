# Contributing

Thanks for improving Aqian.

## Requirements

- Windows 10/11 x64
- Node.js 24 (22.23.4+ also works)
- Rust stable with the MSVC toolchain
- Visual Studio Build Tools with the "Desktop development with C++" workload
- WebView2 Runtime

## Local development

```powershell
npm install
npm run tauri dev
```

## Tests

```powershell
npm test
npm run typecheck
cargo test --manifest-path src-tauri/Cargo.toml
```

## Conventions

- Store money as integer cents, never floating point.
- Hand out the rounding remainder in the order people were added.
- Add or update tests whenever behavior changes.
- User-visible text goes through the i18n dictionaries in `src/renderer/src/i18n/locales/`. Add every new key to both `zh-CN.ts` and `en-US.ts`; TypeScript enforces that the key sets match.
- Domain and backend errors carry codes, not translated text.
- Do not commit personal trip data, installers, `node_modules`, `src-tauri/target`, or `release/`.

## Pull requests

1. Branch from `main`.
2. Keep the change focused and describe what users will notice.
3. Make sure tests pass.
4. Include how you tested it, and screenshots for UI changes.

## Release process

1. Bump the version in `package.json`, `src-tauri/Cargo.toml`, and `src-tauri/tauri.conf.json`.
2. Update `CHANGELOG.md`.
3. Commit and push a `vX.Y.Z` tag.
4. GitHub Actions builds the NSIS installer and uploads it to the Release.
