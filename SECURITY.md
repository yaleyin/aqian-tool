# Security

Aqian is a fully offline desktop app:

- No account, no network access, no telemetry.
- Trip data stays on this computer, in `Documents\A钱小工具\projects`.
- The app never uploads trip contents.

## Reporting a vulnerability

Please do not open a public issue with exploit details. Use GitHub's Private vulnerability reporting or a Security Advisory to contact the maintainer privately.

Include, when possible:

- affected version
- steps to reproduce
- potential impact
- suggested fix

## Known release limitation

The installer is not code-signed, so Windows may show an "Unknown publisher" or SmartScreen warning. Download only from this repository's Releases page and verify the SHA256 checksum.
