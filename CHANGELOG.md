# Changelog / 变更日志

All notable changes to this project will be documented in this file.

本项目的所有重要变更均记录在此文件中。

---

## [3.1.0] - 2026-07-08

### Added / 新增
- Windows compatibility: three-tier download fallback mechanism. / Windows 兼容：三级下载兜底机制。
  - `GM_download` → Blob transfer (`GM_xmlhttpRequest` + `<a download>`) → `window.open`
- `sanitizeFileName()` function to strip Windows-invalid characters (`\ / : * ? " < > |`) and enforce 200-char limit. / 新增 `sanitizeFileName()` 函数，清理 Windows 非法字符并限制文件名长度。
- `gmGetBlob()` helper for fetching resources as Blob via `GM_xmlhttpRequest`. / 新增 `gmGetBlob()` 辅助函数，通过 `GM_xmlhttpRequest` 以 Blob 形式获取资源。
- `triggerBlobDownload()` helper using temporary `<a>` element — avoids popup blocker issues common on Windows. / 新增 `triggerBlobDownload()` 辅助函数，使用临时 `<a>` 元素触发下载，避免 Windows 上常见的弹窗拦截问题。

### Changed / 变更
- `downloadUrl` is now `async` with cascading fallback strategy. / `downloadUrl` 改为 `async`，采用级联兜底策略。
- `handleDownload` now `await`s `downloadUrl` to keep loading state accurate. / `handleDownload` 现在 `await` `downloadUrl`，确保加载状态准确。
- `extractMediaFromHtml` regex now uses `[^\s"'<>]` instead of `[^"'<>\\]` to correctly handle backslash-escaped paths in Pinterest JSON. / `extractMediaFromHtml` 正则改用 `[^\s"'<>]`，正确处理 Pinterest JSON 中的反斜杠转义路径。

---

## [3.0.0] - 2026-07-08

### Added / 新增
- Video detection and download support via Pin detail page scraping. / 支持通过 Pin 详情页抓取并下载视频。
- `GM_xmlhttpRequest` integration for fetching Pin page HTML. / 集成 `GM_xmlhttpRequest` 以获取 Pin 页面 HTML。
- Media cache (`mediaCache`) to avoid redundant network requests for the same Pin. / 新增媒体缓存机制，避免对同一 Pin 的重复网络请求。
- `TRY_VIDEO` configuration toggle. / 新增 `TRY_VIDEO` 配置开关。

### Changed / 变更
- Rewrote URL scoring system (`getUrlScore`) to prioritize `/originals/` paths with a significantly higher score. / 重写 URL 评分系统，大幅提升 `/originals/` 路径的优先级。
- Improved `srcset` parsing with proper score calculation for `x` and `w` descriptors. / 改进 `srcset` 解析，正确计算 `x` 和 `w` 描述符的评分。
- Button click handler is now `async` to support video fetching. / 按钮点击处理改为 `async` 以支持视频获取。
- Added loading state (`...`) on the button during download preparation. / 下载准备期间按钮显示加载状态（`...`）。
- Updated `@connect` directives to include `v.pinimg.com` for video downloads. / 更新 `@connect` 指令，新增 `v.pinimg.com` 以支持视频下载。

### Fixed / 修复
- Fixed URL normalization to handle multiple escape sequences (`\u002F`, `\u0026`, `\/`). / 修复 URL 规范化，支持多种转义序列。
- Added `mousedown` event prevention to stop Pinterest from opening detail pages when clicking the download button. / 新增 `mousedown` 事件阻止，防止点击下载按钮时触发 Pinterest 详情页。
- Cleaned up legacy injected button elements from older script versions. / 清理旧版脚本注入的按钮元素。

### Removed / 移除
- Removed dependency on `PinCard__imageWrapper` hover state for button visibility; button is now always visible on hover. / 移除按钮对悬停状态的依赖，改为悬停时始终可见。

---

## [2.0.0] - Previous Release

### Added / 新增
- `srcset` parsing to extract all available image resolutions. / 解析 `srcset` 提取所有可用分辨率。
- Automatic URL rewriting to `/originals/` path on `i.pinimg.com`. / 自动将 URL 改写为 `i.pinimg.com` 的 `/originals/` 路径。
- `MutationObserver` for detecting dynamically loaded image cards. / 使用 `MutationObserver` 检测动态加载的图片卡片。
- Periodic scan fallback (every 2 seconds) for reliability. / 新增定时扫描兜底机制（每 2 秒）。

### Changed / 变更
- Button placement changed from outside to inside the image wrapper. / 按钮位置从图片外部改为内部。
- Improved Pin ID extraction with multiple fallback strategies. / 改进 Pin ID 提取，增加多种回退策略。

---

## [1.0.0] - Initial Release

### Added / 新增
- Basic download button on Pinterest image cards. / Pinterest 图片卡片上的基础下载按钮。
- `GM_download` support for saving images. / 支持通过 `GM_download` 保存图片。
- Fallback to `window.open` when `GM_download` fails. / `GM_download` 失败时降级为 `window.open`。
