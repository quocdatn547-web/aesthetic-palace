// 主应用逻辑
let imageService;
let indexService;
let currentImageId = null;
let masonryLayout = null;

// 初始化
document.addEventListener('DOMContentLoaded', async () => {
  try {
    // 初始化数据库
    await db.init();
    imageService = new ImageService(db);
    indexService = new IndexService();

    // 渲染索引区域
    renderIndexSection();

    // 加载素材库
    await loadGallery();

    // 绑定事件
    bindEvents();

    console.log('审美殿堂初始化完成');
  } catch (error) {
    console.error('初始化失败:', error);
  }
});

// 渲染索引区域
function renderIndexSection() {
  const container = document.getElementById('indexContainer');
  const categories = ['design', 'poster', 'photo', 'resource'];

  container.innerHTML = categories.map(category => {
    const sites = indexService.getSitesByCategory(category);
    const categoryName = indexService.getCategoryName(category);

    return `
      <div class="index-category">
        <h3 class="index-category-title">${categoryName}</h3>
        <div class="index-grid">
          ${sites.map(site => `
            <a href="${site.url}" target="_blank" class="index-button ${site.isCustom ? 'index-button-custom' : ''}"
               data-site-id="${site.id}" title="${site.description}">
              ${site.icon.startsWith('<svg') ? site.icon : `<span class="index-icon">${site.icon}</span>`}
              <span class="index-name">${site.name}</span>
            </a>
          `).join('')}
        </div>
        <button class="add-site-btn" data-category="${category}">
          + 添加网站
        </button>
      </div>
    `;
  }).join('');

  // 绑定添加网站按钮
  document.querySelectorAll('.add-site-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const category = e.target.dataset.category;
      openAddSiteModal(category);
    });
  });

  // 鼠标追踪效果
  document.querySelectorAll('.index-button').forEach(button => {
    button.addEventListener('mousemove', (e) => {
      const rect = button.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      button.style.setProperty('--mouse-x', `${x}%`);
      button.style.setProperty('--mouse-y', `${y}%`);
    });
  });
}

// 加载素材库
async function loadGallery() {
  const images = await imageService.getAllImages();
  const grid = document.getElementById('masonryGrid');
  const emptyState = document.getElementById('emptyState');
  const imageCount = document.getElementById('imageCount');

  imageCount.textContent = `${images.length} 张图片`;

  if (images.length === 0) {
    emptyState.style.display = 'block';
    return;
  }

  emptyState.style.display = 'none';

  // 清空现有内容
  grid.innerHTML = '';

  // 创建瀑布流项目
  images.forEach(image => {
    const item = document.createElement('div');
    item.className = 'masonry-item';
    item.dataset.imageId = image.id;

    const img = document.createElement('img');
    img.src = image.thumbnail;
    img.alt = image.metadata.title;
    img.loading = 'lazy';

    const overlay = document.createElement('div');
    overlay.className = 'masonry-item-overlay';
    overlay.innerHTML = `
      <div class="masonry-item-title">${image.metadata.title}</div>
      <div class="masonry-item-tags">
        ${image.metadata.tags.slice(0, 3).map(tag => `<span class="tag">${tag}</span>`).join('')}
      </div>
    `;

    item.appendChild(img);
    item.appendChild(overlay);
    grid.appendChild(item);

    // 点击打开详情
    item.addEventListener('click', () => openImageDetail(image.id));
  });

  // 等待图片加载后布局
  setTimeout(() => layoutMasonry(), 100);

  // 重新绑定动画效果
  if (window.rebindAnimations) {
    setTimeout(() => window.rebindAnimations(), 200);
  }
}

// 瀑布流布局
function layoutMasonry() {
  const grid = document.getElementById('masonryGrid');
  const items = Array.from(grid.querySelectorAll('.masonry-item'));

  if (items.length === 0) return;

  const columnCount = getColumnCount();
  const gap = 16;
  const columnHeights = new Array(columnCount).fill(0);
  const containerWidth = grid.offsetWidth;
  const itemWidth = (containerWidth - (columnCount - 1) * gap) / columnCount;

  items.forEach(item => {
    const img = item.querySelector('img');
    if (!img.complete) {
      img.onload = () => layoutMasonry();
      return;
    }

    const shortestColumn = columnHeights.indexOf(Math.min(...columnHeights));
    const x = shortestColumn * (itemWidth + gap);
    const y = columnHeights[shortestColumn];

    const aspectRatio = img.naturalHeight / img.naturalWidth;
    const itemHeight = itemWidth * aspectRatio;

    item.style.left = `${x}px`;
    item.style.top = `${y}px`;
    item.style.width = `${itemWidth}px`;

    columnHeights[shortestColumn] += itemHeight + gap;
  });

  grid.style.height = `${Math.max(...columnHeights)}px`;
}

function getColumnCount() {
  const width = window.innerWidth;
  if (width < 480) return 1;
  if (width < 768) return 2;
  if (width < 1200) return 3;
  return 4;
}

// 绑定事件
function bindEvents() {
  // 导航切换
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      e.currentTarget.classList.add('active');

      const section = e.currentTarget.dataset.section;
      if (section === 'gallery') {
        document.getElementById('gallerySection').scrollIntoView({ behavior: 'smooth' });
      } else if (section === 'index') {
        document.getElementById('indexSection').scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // 添加素材按钮
  document.getElementById('addImageBtn').addEventListener('click', openAddImageModal);

  // 关闭弹窗
  document.getElementById('closeAddModal').addEventListener('click', closeAddImageModal);
  document.getElementById('closeDetailModal').addEventListener('click', closeImageDetailModal);
  document.getElementById('closeAddSiteModal').addEventListener('click', closeAddSiteModal);

  // 点击背景关闭弹窗
  document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('active');
      }
    });
  });

  // 上传区域
  const uploadArea = document.getElementById('uploadArea');
  const fileInput = document.getElementById('fileInput');

  uploadArea.addEventListener('click', () => fileInput.click());

  uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = 'var(--color-accent)';
  });

  uploadArea.addEventListener('dragleave', () => {
    uploadArea.style.borderColor = '';
  });

  uploadArea.addEventListener('drop', async (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = '';

    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      await handleImageFile(file);
    }
  });

  fileInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (file) {
      await handleImageFile(file);
    }
  });

  // URL 加载
  document.getElementById('loadUrlBtn').addEventListener('click', async () => {
    const url = document.getElementById('imageUrlInput').value.trim();
    if (url) {
      await handleImageUrl(url);
    }
  });

  // 粘贴上传
  document.addEventListener('paste', async (e) => {
    const modal = document.getElementById('addImageModal');
    if (!modal.classList.contains('active')) return;

    const items = e.clipboardData.items;
    for (let item of items) {
      if (item.type.indexOf('image') !== -1) {
        const file = item.getAsFile();
        await handleImageFile(file);
        break;
      }
    }
  });

  // 保存图片
  document.getElementById('saveImageBtn').addEventListener('click', saveImage);

  // 保存注解
  document.getElementById('saveAnnotationBtn').addEventListener('click', saveAnnotation);

  // 删除图片
  document.getElementById('deleteImageBtn').addEventListener('click', deleteImage);

  // 添加标签
  document.getElementById('addTagInput').addEventListener('keypress', async (e) => {
    if (e.key === 'Enter' && currentImageId) {
      const tag = e.target.value.trim();
      if (tag) {
        await imageService.addTag(currentImageId, tag);
        e.target.value = '';
        await openImageDetail(currentImageId);
      }
    }
  });

  // 保存网站
  document.getElementById('saveSiteBtn').addEventListener('click', saveNewSite);

  // 搜索
  document.getElementById('searchInput').addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    filterGallery(query);
  });

  // 窗口调整
  window.addEventListener('resize', () => {
    layoutMasonry();
  });
}

// 处理图片文件
async function handleImageFile(file) {
  try {
    const thumbnail = await compressImage(file, 400, 0.8);
    const fullImage = await compressImage(file, 1920, 0.9);

    showPreview(thumbnail.dataUrl, fullImage.dataUrl, {
      type: 'upload',
      dimensions: { width: thumbnail.width, height: thumbnail.height }
    });
  } catch (error) {
    console.error('处理图片失败:', error);
    alert('图片处理失败，请重试');
  }
}

// 处理图片 URL
async function handleImageUrl(url) {
  try {
    const thumbnail = await loadImageFromUrl(url, 400, 0.8);
    const fullImage = await loadImageFromUrl(url, 1920, 0.9);

    const indexSite = matchIndexSite(url);

    showPreview(thumbnail.dataUrl, fullImage.dataUrl, {
      type: 'url',
      indexSite,
      originalUrl: url,
      dimensions: { width: thumbnail.width, height: thumbnail.height }
    });
  } catch (error) {
    console.error('加载图片失败:', error);
    alert('无法加载图片，请检查链接是否正确');
  }
}

// 显示预览
function showPreview(thumbnailUrl, fullImageUrl, source) {
  const previewArea = document.getElementById('previewArea');
  const previewImage = document.getElementById('previewImage');
  const sourceInfo = document.getElementById('sourceInfo');

  previewImage.src = thumbnailUrl;
  previewImage.dataset.thumbnail = thumbnailUrl;
  previewImage.dataset.fullImage = fullImageUrl;
  previewImage.dataset.source = JSON.stringify(source);

  if (source.indexSite) {
    sourceInfo.textContent = `来源：${source.indexSite}`;
    sourceInfo.style.display = 'block';
  } else {
    sourceInfo.style.display = 'none';
  }

  previewArea.style.display = 'block';
}

// 保存图片
async function saveImage() {
  const previewImage = document.getElementById('previewImage');
  const title = document.getElementById('imageTitleInput').value.trim() || '未命名';
  const tagsInput = document.getElementById('imageTagsInput').value.trim();
  const tags = tagsInput ? tagsInput.split(',').map(t => t.trim()).filter(t => t) : [];

  const source = JSON.parse(previewImage.dataset.source);

  try {
    await imageService.addImage({
      thumbnail: previewImage.dataset.thumbnail,
      fullImage: previewImage.dataset.fullImage,
      title,
      tags,
      source,
      dimensions: source.dimensions
    });

    closeAddImageModal();
    await loadGallery();
  } catch (error) {
    console.error('保存失败:', error);
    alert('保存失败，请重试');
  }
}

// 打开添加图片弹窗
function openAddImageModal() {
  const modal = document.getElementById('addImageModal');
  modal.classList.add('active');

  // 重置表单
  document.getElementById('imageUrlInput').value = '';
  document.getElementById('imageTitleInput').value = '';
  document.getElementById('imageTagsInput').value = '';
  document.getElementById('previewArea').style.display = 'none';
}

// 关闭添加图片弹窗
function closeAddImageModal() {
  document.getElementById('addImageModal').classList.remove('active');
}

// 打开图片详情
async function openImageDetail(imageId) {
  currentImageId = imageId;
  const image = await imageService.getAllImages().then(images =>
    images.find(img => img.id === imageId)
  );

  if (!image) return;

  const modal = document.getElementById('imageDetailModal');
  document.getElementById('detailTitle').textContent = image.metadata.title;
  document.getElementById('detailImage').src = image.fullImage || image.thumbnail;

  // 元数据
  const metaHtml = `
    <div class="detail-meta-item">
      <span class="detail-meta-label">添加时间</span>
      <span class="detail-meta-value">${formatDate(image.createdAt)}</span>
    </div>
    ${image.source.indexSite ? `
      <div class="detail-meta-item">
        <span class="detail-meta-label">来源</span>
        <span class="detail-meta-value">${image.source.indexSite}</span>
      </div>
    ` : ''}
    <div class="detail-meta-item">
      <span class="detail-meta-label">尺寸</span>
      <span class="detail-meta-value">${image.metadata.dimensions.width} × ${image.metadata.dimensions.height}</span>
    </div>
  `;
  document.getElementById('detailMeta').innerHTML = metaHtml;

  // 标签
  const tagsHtml = image.metadata.tags.map(tag => `
    <span class="tag-removable">
      ${tag}
      <button class="tag-remove" data-tag="${tag}">×</button>
    </span>
  `).join('');
  document.getElementById('detailTags').innerHTML = tagsHtml;

  // 绑定删除标签
  document.querySelectorAll('.tag-remove').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const tag = e.target.dataset.tag;
      await imageService.removeTag(imageId, tag);
      await openImageDetail(imageId);
    });
  });

  // 注解
  document.getElementById('notesTextarea').value = image.annotation.userNotes || '';
  document.getElementById('analysisTextarea').value = image.annotation.analysis || '';

  modal.classList.add('active');
}

// 关闭图片详情弹窗
function closeImageDetailModal() {
  document.getElementById('imageDetailModal').classList.remove('active');
  currentImageId = null;
}

// 保存注解
async function saveAnnotation() {
  if (!currentImageId) return;

  const userNotes = document.getElementById('notesTextarea').value.trim();
  const analysis = document.getElementById('analysisTextarea').value.trim();

  try {
    await imageService.updateAnnotation(currentImageId, { userNotes, analysis });
    alert('保存成功');
  } catch (error) {
    console.error('保存失败:', error);
    alert('保存失败，请重试');
  }
}

// 删除图片
async function deleteImage() {
  if (!currentImageId) return;

  if (confirm('确定要删除这张图片吗？')) {
    try {
      await imageService.deleteImage(currentImageId);
      closeImageDetailModal();
      await loadGallery();
    } catch (error) {
      console.error('删除失败:', error);
      alert('删除失败，请重试');
    }
  }
}

// 打开添加网站弹窗
function openAddSiteModal(category) {
  const modal = document.getElementById('addSiteModal');
  document.getElementById('siteCategorySelect').value = category;
  modal.classList.add('active');
}

// 关闭添加网站弹窗
function closeAddSiteModal() {
  document.getElementById('addSiteModal').classList.remove('active');
  document.getElementById('siteNameInput').value = '';
  document.getElementById('siteUrlInput').value = '';
  document.getElementById('siteDescInput').value = '';
}

// 保存新网站
function saveNewSite() {
  const name = document.getElementById('siteNameInput').value.trim();
  const url = document.getElementById('siteUrlInput').value.trim();
  const description = document.getElementById('siteDescInput').value.trim();
  const category = document.getElementById('siteCategorySelect').value;

  if (!name || !url) {
    alert('请填写网站名称和链接');
    return;
  }

  try {
    indexService.addSite({ name, url, description, category });
    closeAddSiteModal();
    renderIndexSection();
  } catch (error) {
    console.error('添加失败:', error);
    alert('添加失败，请重试');
  }
}

// 筛选素材库
function filterGallery(query) {
  const items = document.querySelectorAll('.masonry-item');

  items.forEach(item => {
    const title = item.querySelector('.masonry-item-title')?.textContent.toLowerCase() || '';
    const tags = Array.from(item.querySelectorAll('.tag')).map(t => t.textContent.toLowerCase());

    const matches = title.includes(query) || tags.some(tag => tag.includes(query));
    item.style.display = matches ? 'block' : 'none';
  });

  layoutMasonry();
}
