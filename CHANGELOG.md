# Changelog

## 1.1.0

International release.

- Added Chinese and English interface with a switch in the corner; the first launch follows the system language.
- Localized all validation and error messages, including errors returned by the Rust backend.
- Renamed the product to **Aqian**. The data folder stays `Documents\A钱小工具\projects` so existing trips keep working.
- The installer now offers English and Simplified Chinese.
- Because the product name changed, Windows treats 1.1.0 as a separate app: if you installed 1.0.0, uninstall the old **A钱小工具** entry after installing Aqian.
- README is available in English (`README.md`) and Chinese (`README.zh-CN.md`).

中文：

- 新增中英文界面切换，首次启动跟随系统语言。
- 校验提示和错误消息全部本地化，包括 Rust 后端返回的错误。
- 产品更名为 **Aqian**，数据目录保持 `文档\A钱小工具\projects` 不变，旧项目可直接打开。
- 安装器支持英文和简体中文。
- README 提供英文（`README.md`）和中文（`README.zh-CN.md`）两个版本。

## 1.0.0

首个公开的 Tauri 版本。

- 使用 Tauri 2 + React + Rust 重写桌面壳。
- 保留项目、人员、活动、均摊、独立输入、计算器和历史记录。
- 数据保存到 `文档\A钱小工具\projects`，与旧 Electron 版兼容。
- 使用系统 WebView2，安装包约 1.5 MiB。
- 保持完全离线，无登录和遥测。
