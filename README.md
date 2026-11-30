# Aqian

[中文说明](README.zh-CN.md) · English

A fully offline Windows desktop app for recording trip expenses and splitting them among people. No account, no network, no telemetry.

![Home screen](docs/screenshots/home.png)

## Features

- Create trips and track people and activities.
- Two split modes: split evenly, or enter each person's amount.
- Overview table shows every person's share per activity and their total due.
- Built-in calculator for amount fields: `+ − × ÷`, parentheses, decimals, keyboard input.
- Reopen saved trips and keep editing.
- Changes save automatically — no save button.
- Chinese and English interface, switchable at any time.
- Project files stay on your computer.

![Trip overview](docs/screenshots/project.png)

## Download and install

Download the latest installer from the **Releases** page:

```text
Aqian-Setup-1.1.0.exe
```

- Windows 10/11 x64.
- Installs for the current user; no administrator rights required.
- Uses the system WebView2 runtime, which ships with Windows 10/11.
- The installer is **not code-signed**, so Windows may show an "Unknown publisher" or SmartScreen warning. Download only from this repository's Releases page and verify the SHA256 checksum attached to the release.

## Usage

1. Create a trip and give it a name.
2. Add the people on the trip.
3. Add an activity, select participants, enter the amount.
4. Choose split evenly or enter amounts individually.
5. Check each person's total in the trip overview.

### Calculator

The calculator button next to every amount field supports:

- `+ − × ÷`
- Parentheses
- Decimals
- Backspace and clear
- Keyboard input
- Enter to calculate, Esc to close

![Calculator](docs/screenshots/calculator.png)

### Saved trips

![Saved trips](docs/screenshots/history.png)

## Language

Aqian starts in Chinese on Chinese systems and in English everywhere else. Use the language button in the top-right corner to switch; the choice is remembered.

## Data location

```text
Documents\A钱小工具\projects\
```

Each trip is one JSON file. Copy the whole `Documents\A钱小工具` folder to move your data.

The folder name stays in Chinese on purpose: it keeps data compatible with earlier versions of the app. Uninstalling does not delete this folder.

## Development

Requirements:

- Node.js 24 (22.23.4+ also works)
- Rust stable with the MSVC toolchain
- Visual Studio Build Tools with the "Desktop development with C++" workload
- WebView2 Runtime

```powershell
npm install
npm run tauri dev
```

If PowerShell cannot find the MSVC linker, open the Visual Studio x64 Developer Command Prompt or load `vcvars64.bat` first.

## Tests

```powershell
npm test
npm run typecheck
cargo test --manifest-path src-tauri/Cargo.toml
```

## Build the installer

```powershell
npm run tauri build
```

The NSIS installer is written to `src-tauri/target/release/bundle/nsis/`. It is about 1.5 MiB, and the main executable about 4.3 MB, because the app uses the system WebView2 instead of bundling Chromium.

## Release

Pushing a `vX.Y.Z` tag makes GitHub Actions:

- build the NSIS installer on Windows
- create a GitHub Release
- upload the installer as `Aqian-Setup-X.Y.Z.exe`
- attach a SHA256 checksum file

See `CONTRIBUTING.md` for details.

## Privacy

- No account, no network calls, no telemetry.
- Trip data stays on this computer.
- The app never uploads trip contents.

See `SECURITY.md` for more.

## License

[MIT](LICENSE) © 2026 ylyin
