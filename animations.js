// 动画系统 - 自定义光标、涟漪、滚动动画

// ===== 自定义光标 =====
class CustomCursor {
  constructor() {
    this.cursor = document.createElement('div');
    this.cursor.className = 'custom-cursor';
    this.cursorTrail = [];

    for (let i = 0; i < 10; i++) {
      const trail = document.createElement('div');
      trail.className = 'cursor-trail';
      trail.style.transitionDelay = `${i * 20}ms`;
      document.body.appendChild(trail);
      this.cursorTrail.push(trail);
    }

    document.body.appendChild(this.cursor);

    document.addEventListener('mousemove', (e) => this.move(e));

    // hover 交互元素时放大
    document.querySelectorAll('a, button, .masonry-item, .index-button').forEach(el => {
      el.addEventListener('mouseenter', () => this.cursor.classList.add('cursor-hover'));
      el.addEventListener('mouseleave', () => this.cursor.classList.remove('cursor-hover'));
    });
  }

  move(e) {
    this.cursor.style.left = e.clientX + 'px';
    this.cursor.style.top = e.clientY + 'px';

    this.cursorTrail.forEach((trail, index) => {
      setTimeout(() => {
        trail.style.left = e.clientX + 'px';
        trail.style.top = e.clientY + 'px';
      }, index * 20);
    });
  }
}

// ===== 涟漪效果 =====
function createRipple(e) {
  const ripple = document.createElement('div');
  ripple.className = 'ripple-effect';

  const x = e.clientX;
  const y = e.clientY;

  ripple.style.left = x + 'px';
  ripple.style.top = y + 'px';

  document.body.appendChild(ripple);

  // 粒子爆炸
  for (let i = 0; i < 12; i++) {
    const particle = document.createElement('div');
    particle.className = 'ripple-particle';
    particle.style.left = x + 'px';
    particle.style.top = y + 'px';

    const angle = (Math.PI * 2 * i) / 12;
    const velocity = 100 + Math.random() * 50;

    particle.style.setProperty('--tx', Math.cos(angle) * velocity + 'px');
    particle.style.setProperty('--ty', Math.sin(angle) * velocity + 'px');

    document.body.appendChild(particle);

    setTimeout(() => particle.remove(), 1000);
  }

  setTimeout(() => ripple.remove(), 1000);
}

// ===== 滚动触发动画 =====
class ScrollAnimations {
  constructor() {
    this.observer = new IntersectionObserver(
      (entries) => this.handleIntersect(entries),
      {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
      }
    );

    this.observe();
  }

  observe() {
    document.querySelectorAll('.masonry-item, .index-category, .section-header').forEach(el => {
      el.classList.add('scroll-animate');
      this.observer.observe(el);
    });
  }

  handleIntersect(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('scroll-animate-active');

        // 光束扫描效果
        const beam = document.createElement('div');
        beam.className = 'light-beam';
        entry.target.appendChild(beam);

        setTimeout(() => beam.remove(), 800);
      }
    });
  }
}

// ===== 磁吸效果 =====
function initMagneticButtons() {
  document.querySelectorAll('.index-button').forEach(button => {
    button.addEventListener('mousemove', (e) => {
      const rect = button.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      const distance = Math.sqrt(x * x + y * y);
      const maxDistance = 100;

      if (distance < maxDistance) {
        const force = (maxDistance - distance) / maxDistance;
        button.style.transform = `translate(${x * force * 0.3}px, ${y * force * 0.3}px) scale(1.1)`;
      }
    });

    button.addEventListener('mouseleave', () => {
      button.style.transform = '';
    });
  });
}

// ===== 页面加载动画 =====
function pageLoadAnimation() {
  const loader = document.createElement('div');
  loader.className = 'page-loader';
  loader.innerHTML = `
    <div class="loader-logo">审美殿堂</div>
    <div class="loader-particles"></div>
  `;
  document.body.appendChild(loader);

  // 粒子爆炸
  for (let i = 0; i < 50; i++) {
    const particle = document.createElement('div');
    particle.className = 'loader-particle';

    const angle = (Math.PI * 2 * i) / 50;
    const velocity = 200 + Math.random() * 100;

    particle.style.setProperty('--tx', Math.cos(angle) * velocity + 'px');
    particle.style.setProperty('--ty', Math.sin(angle) * velocity + 'px');
    particle.style.animationDelay = `${1.5 + Math.random() * 0.3}s`;

    loader.querySelector('.loader-particles').appendChild(particle);
  }

  setTimeout(() => {
    loader.classList.add('loader-fade-out');
    setTimeout(() => loader.remove(), 500);
  }, 2500);
}

// ===== 3D 倾斜效果 =====
function init3DTilt() {
  const tiltEnabled = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1025px)').matches;

  if (!tiltEnabled) return;

  document.querySelectorAll('.masonry-item').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -8;
      const rotateY = ((x - centerX) / centerX) * 8;

      card.style.setProperty('--rotate-x', `${rotateX}deg`);
      card.style.setProperty('--rotate-y', `${rotateY}deg`);
    });

    card.addEventListener('mouseleave', () => {
      card.style.setProperty('--rotate-x', '0deg');
      card.style.setProperty('--rotate-y', '0deg');
    });
  });
}

// ===== 初始化所有动画 =====
function initAnimations() {
  // 自定义光标（仅桌面）
  if (window.innerWidth > 1024) {
    new CustomCursor();
    document.body.style.cursor = 'none';
  }

  // 点击涟漪 - 已关闭
  // document.addEventListener('click', createRipple);

  // 滚动动画
  new ScrollAnimations();

  // 磁吸按钮
  setTimeout(initMagneticButtons, 500);

  // 3D 倾斜
  setTimeout(init3DTilt, 500);

  // 页面加载动画
  if (document.readyState === 'loading') {
    pageLoadAnimation();
  }
}

// 启动
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAnimations);
} else {
  initAnimations();
}

// 动态添加元素时重新绑定
window.rebindAnimations = function() {
  init3DTilt();
  initMagneticButtons();
  new ScrollAnimations();
};
