# Pinterest Original Image Downloader

A Tampermonkey userscript that adds a download button to Pinterest images, allowing you to save original high-resolution images and videos with a single click.

## Features

- **One-click download** — A "下载" button appears on every Pinterest image card
- **Original resolution** — Automatically extracts the highest quality image from `srcset`, preferring `/originals/` URLs
- **Video support** — Detects and downloads video content from Pin detail pages when available
- **Non-intrusive UI** — Button is placed inside the image wrapper without disrupting the masonry layout
- **Smart caching** — Pin page media data is cached to avoid redundant network requests
- **Fallback handling** — Falls back to opening the URL in a new tab if `GM_download` is unavailable

## Installation

1. Install a userscript manager for your browser:
   - [Tampermonkey](https://www.tampermonkey.net/) (Chrome, Firefox, Edge, Safari)
   - [Violentmonkey](https://violentmonkey.github.io/) (Chrome, Firefox)
2. Click the script file below to install:
   - [`pinterest-download.user.js`](pinterest-download.user.js)
3. Grant the requested permissions when prompted

## Usage

1. Navigate to [Pinterest](https://www.pinterest.com/)
2. Browse images as usual — a red **下载** button will appear on the top-left corner of each image card
3. Click the button to download the highest-resolution image (or video) available
4. Files are saved as `pinterest_{pin_id}.{ext}`

## Configuration

You can modify these constants at the top of the script:

| Constant | Default | Description |
|----------|---------|-------------|
| `BUTTON_POSITION` | `left-inside` | Button placement: `left-inside` (inside the image) or `left-outside` (outside the image) |
| `TRY_VIDEO` | `true` | Whether to fetch Pin detail pages to look for video content |

## How It Works

The script uses a `MutationObserver` combined with periodic scanning to detect new image cards in Pinterest's masonry layout. For each card, it:

1. Parses the `<img>` element's `srcset` attribute to find all available resolutions
2. Scores each URL based on resolution (preferring `/originals/` paths)
3. If no `/originals/` URL exists, rewrites the best available URL to point to the `/originals/` path on `i.pinimg.com`
4. Optionally fetches the Pin detail page to extract embedded video URLs (`.mp4`)
5. Uses `GM_download` to save the file, with a `window.open` fallback

## Permissions

The script requires the following Tampermonkey permissions:

- `GM_download` — Download files to your computer
- `GM_xmlhttpRequest` — Fetch Pin detail pages for video extraction
- Access to `pinterest.com`, `www.pinterest.com`, `i.pinimg.com`, `v.pinimg.com`

## Browser Compatibility

Tested on:

- Chrome / Chromium (with Tampermonkey)
- Firefox (with Tampermonkey / Violentmonkey)
- Edge (with Tampermonkey)
- Windows 10 / 11 — full support with three-tier download fallback:
  1. `GM_download` (fastest, writes directly to disk)
  2. Blob transfer via `GM_xmlhttpRequest` + `<a download>` (bypasses popup blockers)
  3. `window.open` (last resort)

Filenames are automatically sanitized to remove Windows-invalid characters (`\ / : * ? " < > |`).

## Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

# Pinterest 原图下载按钮

一个 Tampermonkey 油猴脚本，在 Pinterest 图片上添加下载按钮，一键保存高清原图与视频。

## 功能特性

- **一键下载** — 每张 Pinterest 图片卡片上自动出现「下载」按钮
- **原图分辨率** — 自动从 `srcset` 中提取最高画质，优先选择 `/originals/` 路径
- **视频支持** — 自动检测并下载 Pin 详情页中的视频内容
- **无侵入式 UI** — 按钮置于图片容器内部，不破坏瀑布流布局
- **智能缓存** — 缓存 Pin 页面媒体数据，避免重复网络请求
- **降级处理** — 当 `GM_download` 不可用时，自动在新标签页中打开图片

## 安装步骤

1. 安装浏览器扩展：
   - [Tampermonkey](https://www.tampermonkey.net/)（Chrome / Firefox / Edge / Safari）
   - [Violentmonkey](https://violentmonkey.github.io/)（Chrome / Firefox）
2. 点击下面的脚本文件进行安装：
   - [`pinterest-download.user.js`](pinterest-download.user.js)
3. 在弹出的权限请求中点击「允许」

## 使用方法

1. 打开 [Pinterest](https://www.pinterest.com/)
2. 正常浏览图片 — 每张卡片左上角会出现红色「下载」按钮
3. 点击按钮即可下载当前可用的最高分辨率图片或视频
4. 文件保存为 `pinterest_{pin_id}.{ext}` 格式

## 配置项

修改脚本顶部的常量即可自定义行为：

| 常量 | 默认值 | 说明 |
|------|--------|------|
| `BUTTON_POSITION` | `left-inside` | 按钮位置：`left-inside`（图片内部）或 `left-outside`（图片外侧） |
| `TRY_VIDEO` | `true` | 是否访问 Pin 详情页以查找视频资源 |

## 工作原理

脚本通过 `MutationObserver` 配合定时扫描，检测 Pinterest 瀑布流中新出现的图片卡片。对每张卡片执行以下流程：

1. 解析 `<img>` 元素的 `srcset` 属性，获取所有可用分辨率
2. 根据分辨率对 URL 评分（优先匹配 `/originals/` 路径）
3. 若无 `/originals/` URL，则将最佳 URL 改写为 `i.pinimg.com` 的 `/originals/` 路径
4. 可选地请求 Pin 详情页，提取内嵌的视频 URL（`.mp4`）
5. 使用 `GM_download` 下载文件，不可用时降级为 `window.open`

## 所需权限

- `GM_download` — 下载文件到本地
- `GM_xmlhttpRequest` — 请求 Pin 详情页以提取视频
- 域名访问：`pinterest.com`、`www.pinterest.com`、`i.pinimg.com`、`v.pinimg.com`

## 浏览器兼容性

已在以下环境测试：

- Chrome / Chromium（Tampermonkey）
- Firefox（Tampermonkey / Violentmonkey）
- Edge（Tampermonkey）
- Windows 10 / 11 — 完整支持，三级下载兜底机制：
  1. `GM_download`（最快，直接写入磁盘）
  2. Blob 中转（`GM_xmlhttpRequest` + `<a download>`，绕过弹窗拦截器）
  3. `window.open`（最终兜底）

文件名会自动清理 Windows 非法字符（`\ / : * ? " < > |`）。

## 参与贡献

欢迎贡献代码！请参阅 [CONTRIBUTING.md](CONTRIBUTING.md) 了解贡献指南。

## 许可证

本项目基于 MIT 许可证开源，详见 [LICENSE](LICENSE) 文件。
