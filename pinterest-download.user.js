// ==UserScript==
// @name         Pinterest 原图下载按钮 - 稳定最终版
// @namespace    https://pinterest.com/
// @version      3.1.0
// @description  在 Pinterest 图片左侧添加下载按钮，优先下载 srcset 中的 originals 原图，不破坏瀑布流布局。
// @author       leohang
// @match        https://www.pinterest.com/*
// @match        https://pinterest.com/*
// @grant        GM_download
// @grant        GM_xmlhttpRequest
// @connect      pinterest.com
// @connect      www.pinterest.com
// @connect      i.pinimg.com
// @connect      v.pinimg.com
// @run-at       document-idle
// ==/UserScript==

(function () {
  'use strict';

  const BTN_CLASS = 'lh-pinterest-download-btn-v3';
  const STYLE_ID = 'lh-pinterest-download-style-v3';
  const MARK_ATTR = 'data-lh-download-ready';

  /**
   * 按钮位置：
   * left-inside  = 图片内部左上角
   * left-outside = 图片外侧左边
   */
  const BUTTON_POSITION = 'left-inside';

  /**
   * true：点击时会额外请求 Pin 详情页，尝试找视频。
   * false：只下载当前卡片 srcset 里的原图，速度最快。
   */
  const TRY_VIDEO = true;

  const mediaCache = new Map();

  function normalizeUrl(url) {
    if (!url) return null;

    return String(url)
      .replace(/\\u002F/g, '/')
      .replace(/\\u0026/g, '&')
      .replace(/\\\//g, '/')
      .replace(/&amp;/g, '&');
  }

  function getPinIdFromCard(card) {
    if (!card) return null;

    const selfId = card.getAttribute('data-test-pin-id');
    if (selfId) return selfId;

    const node = card.querySelector('[data-test-pin-id]');
    if (node) {
      const id = node.getAttribute('data-test-pin-id');
      if (id) return id;
    }

    const link = card.querySelector('a[href*="/pin/"]');
    if (link) {
      const href = link.getAttribute('href') || link.href || '';
      const match = href.match(/\/pin\/(\d+)/);
      if (match) return match[1];
    }

    const pageMatch = location.pathname.match(/\/pin\/(\d+)/);
    return pageMatch ? pageMatch[1] : null;
  }

  function getPinCardFromWrapper(wrapper) {
    return (
      wrapper.closest('[data-test-id="pin"]') ||
      wrapper.closest('[data-test-pin-id]') ||
      wrapper.closest('[role="listitem"]')
    );
  }

  function getUrlScore(url) {
    if (!url) return 0;

    if (url.includes('/originals/')) return 999999;

    const match = url.match(/\/(\d+)x\//);
    if (match) return Number(match[1]);

    if (url.includes('/736x/')) return 736;
    if (url.includes('/564x/')) return 564;
    if (url.includes('/474x/')) return 474;
    if (url.includes('/236x/')) return 236;

    return 0;
  }

  function parseSrcset(srcset) {
    if (!srcset) return [];

    return srcset
      .split(',')
      .map(item => item.trim())
      .map(item => {
        const parts = item.split(/\s+/);
        const url = parts[0];
        const desc = parts[1] || '';
        let score = getUrlScore(url);

        if (/^[\d.]+x$/.test(desc)) {
          score += parseFloat(desc.replace('x', '')) * 1000;
        }

        if (/^\d+w$/.test(desc)) {
          score += parseInt(desc.replace('w', ''), 10);
        }

        return {
          url: normalizeUrl(url),
          score
        };
      })
      .filter(item => item.url);
  }

  function toOriginalUrl(url) {
    if (!url) return null;

    try {
      const u = new URL(normalizeUrl(url), location.href);

      if (!u.hostname.includes('pinimg.com')) {
        return u.toString();
      }

      u.pathname = u.pathname.replace(
        /\/(60x60|75x75_RS|136x136|170x|236x|474x|564x|736x|1200x|originals)\//,
        '/originals/'
      );

      return u.toString();
    } catch (e) {
      return normalizeUrl(url);
    }
  }

  function getBestImageFromWrapper(wrapper) {
    const img = wrapper.querySelector('img[src], img[srcset]');
    if (!img) return null;

    const urls = [];

    parseSrcset(img.getAttribute('srcset') || '').forEach(item => {
      urls.push(item.url);
    });

    if (img.getAttribute('src')) urls.push(img.getAttribute('src'));
    if (img.currentSrc) urls.push(img.currentSrc);
    if (img.src) urls.push(img.src);

    const cleanUrls = Array.from(new Set(urls.map(normalizeUrl).filter(Boolean)));

    const original = cleanUrls.find(url => url.includes('/originals/'));
    if (original) return original;

    const best = cleanUrls.sort((a, b) => getUrlScore(b) - getUrlScore(a))[0];

    return best ? toOriginalUrl(best) : null;
  }

  function extractMediaFromHtml(html) {
    const text = normalizeUrl(html);

    // 匹配视频 URL：支持正斜杠和反斜杠转义（Windows 环境下 Pinterest JSON 可能返回 \\/）
    const videos = Array.from(
      text.matchAll(/https?:\/\/v\.pinimg\.com\/[^"'<>\s]+?\.mp4[^"'<>\s]*/gi)
    )
      .map(m => normalizeUrl(m[0]))
      .filter(Boolean);

    // 匹配图片 URL：同样覆盖反斜杠转义场景
    const images = Array.from(
      text.matchAll(/https?:\/\/i\.pinimg\.com\/[^"'<>\s]+?\.(jpg|jpeg|png|webp)/gi)
    )
      .map(m => normalizeUrl(m[0]))
      .filter(Boolean);

    const uniqueVideos = Array.from(new Set(videos));

    const uniqueImages = Array.from(new Set(images)).sort((a, b) => {
      return getUrlScore(b) - getUrlScore(a);
    });

    const bestImage =
      uniqueImages.find(url => url.includes('/originals/')) ||
      uniqueImages.find(url => url.includes('/1200x/')) ||
      uniqueImages.find(url => url.includes('/736x/')) ||
      uniqueImages[0] ||
      null;

    return {
      video: uniqueVideos[0] || null,
      image: bestImage ? toOriginalUrl(bestImage) : null
    };
  }

  function gmGetText(url) {
    return new Promise(resolve => {
      GM_xmlhttpRequest({
        method: 'GET',
        url,
        headers: {
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
        },
        onload(res) {
          if (res.status >= 200 && res.status < 300) {
            resolve(res.responseText);
          } else {
            resolve(null);
          }
        },
        onerror() {
          resolve(null);
        }
      });
    });
  }

  async function getPinPageMedia(pinId) {
    if (!pinId) return null;

    if (mediaCache.has(pinId)) {
      return mediaCache.get(pinId);
    }

    const url = `https://www.pinterest.com/pin/${pinId}/`;
    const html = await gmGetText(url);

    if (!html) return null;

    const media = extractMediaFromHtml(html);
    mediaCache.set(pinId, media);

    return media;
  }

  function getFileExt(url, fallback) {
    try {
      const pathname = new URL(url).pathname;
      const match = pathname.match(/\.([a-zA-Z0-9]+)$/);
      if (match) return match[1].toLowerCase();
    } catch (e) {}

    return fallback;
  }

  /**
   * 清理文件名，移除 Windows 非法字符：\ / : * ? " < > |
   * 同时截断过长文件名，避免 Windows MAX_PATH (260) 限制。
   */
  function sanitizeFileName(name) {
    if (!name) return 'download';
    return name
      .replace(/[\\/:*?"<>|]/g, '_')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 200);
  }

  function getFileName(url, pinId, type) {
    const ext = getFileExt(url, type === 'video' ? 'mp4' : 'jpg');
    return sanitizeFileName(`pinterest_${pinId || Date.now()}.${ext}`);
  }

  /**
   * 通过 GM_xmlhttpRequest 以 blob 形式获取资源（绕过跨域限制）。
   * 用于 GM_download 失败时的兜底方案。
   */
  function gmGetBlob(url) {
    return new Promise(resolve => {
      GM_xmlhttpRequest({
        method: 'GET',
        url,
        responseType: 'blob',
        onload(res) {
          if (res.status >= 200 && res.status < 300 && res.response) {
            resolve(res.response);
          } else {
            resolve(null);
          }
        },
        onerror() {
          resolve(null);
        }
      });
    });
  }

  /**
   * 通过创建临时 <a> 元素触发下载。
   * 比 window.open 更可靠：不会被浏览器弹窗拦截器阻断（Windows 常见）。
   */
  function triggerBlobDownload(blobUrl, filename) {
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();

    // 延迟清理，确保下载启动
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    }, 3000);
  }

  async function downloadUrl(url, filename) {
    if (!url) {
      alert('没有找到可下载的资源');
      return;
    }

    const finalUrl = normalizeUrl(url);

    // 方案 1：GM_download（最快，直接写入磁盘）
    try {
      GM_download({
        url: finalUrl,
        name: filename,
        saveAs: false,
        onerror() {
          // 静默失败，走兜底
        }
      });
      return;
    } catch (e) {
      // GM_download 不可用（部分 Windows + Tampermonkey 版本），走兜底
    }

    // 方案 2：Blob 中转下载（跨平台兼容，不受弹窗拦截器影响）
    try {
      const blob = await gmGetBlob(finalUrl);
      if (blob) {
        const blobUrl = URL.createObjectURL(blob);
        triggerBlobDownload(blobUrl, filename);
        return;
      }
    } catch (e) {
      // Blob 方案也失败
    }

    // 方案 3：最终兜底 — 新标签页打开（可能被弹窗拦截器阻断）
    try {
      window.open(finalUrl, '_blank');
    } catch (e) {
      alert('下载失败，请手动右键保存图片：' + finalUrl);
    }
  }

  async function handleDownload(wrapper, btn) {
    const oldText = btn.textContent;
    btn.textContent = '...';
    btn.disabled = true;

    try {
      const card = getPinCardFromWrapper(wrapper);
      const pinId = getPinIdFromCard(card);
      const cardImage = getBestImageFromWrapper(wrapper);

      let finalVideo = null;
      let finalImage = cardImage;

      if (TRY_VIDEO && pinId) {
        const pageMedia = await getPinPageMedia(pinId);

        if (pageMedia) {
          finalVideo = pageMedia.video || null;
          finalImage = pageMedia.image || cardImage;
        }
      }

      if (finalVideo) {
        await downloadUrl(finalVideo, getFileName(finalVideo, pinId, 'video'));
        return;
      }

      if (finalImage) {
        await downloadUrl(finalImage, getFileName(finalImage, pinId, 'image'));
        return;
      }

      alert('没有找到高清图片或视频地址');
    } finally {
      btn.textContent = oldText;
      btn.disabled = false;
    }
  }

  function createButton(wrapper) {
    if (!wrapper || wrapper.getAttribute(MARK_ATTR) === '1') return;

    const img = wrapper.querySelector('img[src], img[srcset]');
    if (!img) return;

    const card = getPinCardFromWrapper(wrapper);
    const pinId = getPinIdFromCard(card);
    const link = wrapper.closest('a[href*="/pin/"]') || card?.querySelector?.('a[href*="/pin/"]');

    /**
     * 避免非 Pin 图片，比如头像、图标、搜索图标。
     */
    if (!pinId && !link) return;

    wrapper.setAttribute(MARK_ATTR, '1');

    const btn = document.createElement('button');
    btn.className = BTN_CLASS;
    btn.type = 'button';
    btn.textContent = '下载';
    btn.title = '下载高清图片/视频';

    btn.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      handleDownload(wrapper, btn);
    }, true);

    /**
     * 防止鼠标按下时触发 Pinterest 打开详情页。
     */
    btn.addEventListener('mousedown', e => {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
    }, true);

    wrapper.appendChild(btn);
  }

  function scan() {
    /**
     * 你的 HTML 中真实图片容器就是 .PinCard__imageWrapper。
     */
    const wrappers = document.querySelectorAll('.PinCard__imageWrapper');

    wrappers.forEach(wrapper => {
      createButton(wrapper);
    });
  }

  function cleanupOldInjectedButtons() {
    document
      .querySelectorAll(
        [
          '.pinterest-hd-download-btn',
          '.pinterest-floating-download-btn-v2',
          '.pinterest-one-download-btn',
          '#pinterest-one-download-btn-v2',
          '#pinterest-one-download-btn-fixed-v21'
        ].join(',')
      )
      .forEach(el => el.remove());
  }

  function injectStyle() {
  if (document.getElementById(STYLE_ID)) return;

  const style = document.createElement('style');
  style.id = STYLE_ID;

  const positionCss =
    BUTTON_POSITION === 'left-outside'
      ? `
        left: -52px !important;
        top: 8px !important;
      `
      : `
        left: 8px !important;
        top: 8px !important;
      `;

  style.textContent = `
    .${BTN_CLASS} {
      position: absolute !important;
      ${positionCss}
      z-index: 2147483647 !important;

      min-width: 46px !important;
      height: 30px !important;
      line-height: 30px !important;
      padding: 0 10px !important;
      margin: 0 !important;

      border: none !important;
      border-radius: 999px !important;
      background: rgba(230, 0, 35, 0.94) !important;
      color: #fff !important;

      font-size: 12px !important;
      font-weight: 700 !important;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif !important;

      cursor: pointer !important;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.24) !important;
      opacity: 0 !important;

      pointer-events: auto !important;
      box-sizing: border-box !important;
      user-select: none !important;

      transition:
        opacity 0.15s ease,
        background-color 0.15s ease,
        transform 0.15s ease !important;
    }

    .PinCard__imageWrapper:hover .${BTN_CLASS},
    .${BTN_CLASS}:hover {
      opacity: 1 !important;
    }

    .${BTN_CLASS}:hover {
      background: rgba(180, 0, 30, 0.98) !important;
      transform: scale(1.03) !important;
    }

    .${BTN_CLASS}:active {
      transform: scale(0.97) !important;
    }

    .${BTN_CLASS}:disabled {
      cursor: wait !important;
      opacity: 0.7 !important;
      transform: none !important;
    }
  `;

  document.head.appendChild(style);
}

  function init() {
    cleanupOldInjectedButtons();
    injectStyle();
    scan();

    const observer = new MutationObserver(() => {
      scan();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    setInterval(scan, 2000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();