// 工具函数：图片压缩、颜色提取等

// 生成 UUID
function generateId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// 压缩图片
async function compressImage(file, maxWidth = 400, quality = 0.8) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        const ratio = Math.min(maxWidth / img.width, 1);
        canvas.width = img.width * ratio;
        canvas.height = img.height * ratio;

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve({
          dataUrl: canvas.toDataURL('image/jpeg', quality),
          width: canvas.width,
          height: canvas.height
        });
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

// 从 URL 加载图片并压缩
async function loadImageFromUrl(url, maxWidth = 400, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      const ratio = Math.min(maxWidth / img.width, 1);
      canvas.width = img.width * ratio;
      canvas.height = img.height * ratio;

      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve({
        dataUrl: canvas.toDataURL('image/jpeg', quality),
        width: canvas.width,
        height: canvas.height
      });
    };
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = url;
  });
}

// 提取主色调
function extractDominantColor(imageElement) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  canvas.width = imageElement.width;
  canvas.height = imageElement.height;
  ctx.drawImage(imageElement, 0, 0);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const colorMap = {};

  // 采样
  for (let i = 0; i < data.length; i += 40) {
    const r = Math.round(data[i] / 10) * 10;
    const g = Math.round(data[i + 1] / 10) * 10;
    const b = Math.round(data[i + 2] / 10) * 10;

    // 跳过太暗或太亮的颜色
    if (r + g + b < 50 || r + g + b > 700) continue;

    const rgb = `${r},${g},${b}`;
    colorMap[rgb] = (colorMap[rgb] || 0) + 1;
  }

  if (Object.keys(colorMap).length === 0) return '#58a6ff';

  const dominant = Object.keys(colorMap).reduce((a, b) =>
    colorMap[a] > colorMap[b] ? a : b
  );

  const [r, g, b] = dominant.split(',').map(Number);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

// 从 HTML 中提取 URL
function extractUrlFromHtml(html) {
  if (!html) return null;
  const match = html.match(/src=["']([^"']+)["']/);
  return match ? match[1] : null;
}

// 匹配索引网站
function matchIndexSite(url) {
  if (!url) return null;

  const sites = {
    'behance.net': 'Behance',
    'dribbble.com': 'Dribbble',
    'awwwards.com': 'Awwwards',
    'muz.li': 'Muzli',
    'impawards.com': 'IMP Awards',
    'unsplash.com': 'Unsplash',
    'pexels.com': 'Pexels',
    'pinterest.com': 'Pinterest',
    'designspiration.com': 'Designspiration'
  };

  for (const [domain, name] of Object.entries(sites)) {
    if (url.includes(domain)) return name;
  }

  return null;
}

// 格式化日期
function formatDate(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now - date;

  if (diff < 60000) return '刚刚';
  if (diff < 3600000) return `${Math.floor(diff / 60000)} 分钟前`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)} 小时前`;
  if (diff < 604800000) return `${Math.floor(diff / 86400000)} 天前`;

  return date.toLocaleDateString('zh-CN');
}
