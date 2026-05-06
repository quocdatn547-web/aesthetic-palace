// 索引网站管理服务
class IndexService {
  constructor() {
    this.storageKey = 'aesthetic_index_sites';
    this.initDefaultSites();
  }

  initDefaultSites() {
    if (!localStorage.getItem(this.storageKey)) {
      const defaultSites = [
        // 设计灵感平台
        {
          id: 'behance',
          name: 'Behance',
          url: 'https://www.behance.net',
          icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2L2 7L12 12L22 7L12 2Z"/><path d="M2 17L12 22L22 17"/><path d="M2 12L12 17L22 12"/></svg>',
          description: 'Adobe 旗下全球最大创意作品展示平台',
          tags: ['作品展示', '创意社区'],
          category: 'design',
          isCustom: false,
          order: 1
        },
        {
          id: 'dribbble',
          name: 'Dribbble',
          url: 'https://dribbble.com',
          icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
          description: 'UI/UX 设计师的精英社区',
          tags: ['UI/UX'],
          category: 'design',
          isCustom: false,
          order: 2
        },
        {
          id: 'awwwards',
          name: 'Awwwards',
          url: 'https://www.awwwards.com',
          icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2L2 7L12 12L22 7L12 2Z"/><path d="M2 17L12 22L22 17"/><path d="M2 12L12 17L22 12"/></svg>',
          description: '网页设计奖项平台',
          tags: ['网页设计'],
          category: 'design',
          isCustom: false,
          order: 3
        },
        {
          id: 'muzli',
          name: 'Muzli',
          url: 'https://muz.li',
          icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/></svg>',
          description: '设计灵感聚合器',
          tags: ['灵感聚合'],
          category: 'design',
          isCustom: false,
          order: 4
        },
        // 电影海报
        {
          id: 'impawards',
          name: 'IMP Awards',
          url: 'http://www.impawards.com',
          icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="3" width="20" height="18" rx="2"/><path d="M7 3v18M17 3v18"/></svg>',
          description: '互联网最大的电影海报数据库',
          tags: ['海报数据库', '高清资源'],
          category: 'poster',
          isCustom: false,
          order: 5
        },
        // 壁纸与摄影
        {
          id: 'unsplash',
          name: 'Unsplash',
          url: 'https://unsplash.com',
          icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>',
          description: '高质量免费摄影作品平台',
          tags: ['免费高清'],
          category: 'photo',
          isCustom: false,
          order: 6
        },
        {
          id: 'pexels',
          name: 'Pexels',
          url: 'https://www.pexels.com',
          icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
          description: '免费高清图片和视频素材库',
          tags: ['图片视频'],
          category: 'photo',
          isCustom: false,
          order: 7
        },
        // 综合设计资源
        {
          id: 'pinterest',
          name: 'Pinterest',
          url: 'https://www.pinterest.com',
          icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>',
          description: '视觉发现引擎',
          tags: ['视觉搜索'],
          category: 'resource',
          isCustom: false,
          order: 8
        },
        {
          id: 'designspiration',
          name: 'Designspiration',
          url: 'https://www.designspiration.com',
          icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/><path d="M11 8a3 3 0 0 0-3 3"/></svg>',
          description: '设计灵感搜索引擎',
          tags: ['灵感搜索'],
          category: 'resource',
          isCustom: false,
          order: 9
        }
      ];

      localStorage.setItem(this.storageKey, JSON.stringify(defaultSites));
    }
  }

  getAllSites() {
    const data = localStorage.getItem(this.storageKey);
    return data ? JSON.parse(data) : [];
  }

  getSitesByCategory(category) {
    return this.getAllSites().filter(site => site.category === category);
  }

  addSite(siteData) {
    const sites = this.getAllSites();
    const newSite = {
      id: generateId(),
      name: siteData.name,
      url: siteData.url,
      icon: siteData.icon || '🔗',
      description: siteData.description || '',
      tags: siteData.tags || [],
      category: siteData.category,
      isCustom: true,
      order: sites.length + 1
    };

    sites.push(newSite);
    localStorage.setItem(this.storageKey, JSON.stringify(sites));
    return newSite;
  }

  updateSite(id, updates) {
    const sites = this.getAllSites();
    const index = sites.findIndex(s => s.id === id);

    if (index === -1) throw new Error('Site not found');

    sites[index] = { ...sites[index], ...updates };
    localStorage.setItem(this.storageKey, JSON.stringify(sites));
    return sites[index];
  }

  deleteSite(id) {
    const sites = this.getAllSites();
    const filtered = sites.filter(s => s.id !== id);
    localStorage.setItem(this.storageKey, JSON.stringify(filtered));
  }

  getCategoryName(category) {
    const names = {
      'design': '设计灵感平台',
      'poster': '电影海报',
      'photo': '壁纸与摄影',
      'resource': '综合设计资源'
    };
    return names[category] || '其他';
  }
}
