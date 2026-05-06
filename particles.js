// 粒子系统 - 已关闭
// 如需启用，取消下面的注释

/*
class ParticleSystem {
  // ... 原有代码
}

let particleSystem;

function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  if (canvas && window.innerWidth > 768) {
    particleSystem = new ParticleSystem(canvas);
    particleSystem.start();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initParticles);
} else {
  initParticles();
}
*/
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.particles = [];
    this.mouse = { x: 0, y: 0, radius: 150 };
    this.scrollY = 0;

    this.resize();
    this.init();

    window.addEventListener('resize', () => this.resize());
    window.addEventListener('mousemove', (e) => this.updateMouse(e));
    window.addEventListener('scroll', () => this.updateScroll());
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = document.documentElement.scrollHeight;
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
  }

  init() {
    const particleCount = this.getParticleCount();
    this.particles = [];

    for (let i = 0; i < particleCount; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        size: Math.random() * 2 + 0.5,
        speedX: (Math.random() - 0.5) * 0.3,
        speedY: (Math.random() - 0.5) * 0.3,
        opacity: Math.random() * 0.5 + 0.3,
        hue: Math.random() * 60 + 30 // 金色范围
      });
    }
  }

  getParticleCount() {
    const width = window.innerWidth;
    if (width > 1440) return 1000;
    if (width > 1024) return 500;
    if (width > 768) return 200;
    return 0; // 移动端关闭
  }

  updateMouse(e) {
    this.mouse.x = e.clientX;
    this.mouse.y = e.clientY + window.scrollY;
  }

  updateScroll() {
    this.scrollY = window.scrollY;
  }

  update() {
    this.particles.forEach(particle => {
      // 基础移动
      particle.x += particle.speedX;
      particle.y += particle.speedY;

      // 边界检测
      if (particle.x < 0 || particle.x > this.canvas.width) particle.speedX *= -1;
      if (particle.y < 0 || particle.y > this.canvas.height) particle.speedY *= -1;

      // 鼠标吸引
      const dx = this.mouse.x - particle.x;
      const dy = this.mouse.y - particle.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < this.mouse.radius) {
        const force = (this.mouse.radius - distance) / this.mouse.radius;
        const angle = Math.atan2(dy, dx);
        particle.x += Math.cos(angle) * force * 2;
        particle.y += Math.sin(angle) * force * 2;
      }

      // 闪烁效果
      particle.opacity += (Math.random() - 0.5) * 0.02;
      particle.opacity = Math.max(0.1, Math.min(0.8, particle.opacity));
    });
  }

  draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.particles.forEach(particle => {
      // 金色渐变
      const gradient = this.ctx.createRadialGradient(
        particle.x, particle.y, 0,
        particle.x, particle.y, particle.size * 3
      );
      gradient.addColorStop(0, `hsla(${particle.hue}, 80%, 60%, ${particle.opacity})`);
      gradient.addColorStop(1, `hsla(${particle.hue}, 80%, 60%, 0)`);

      this.ctx.fillStyle = gradient;
      this.ctx.beginPath();
      this.ctx.arc(particle.x, particle.y, particle.size * 3, 0, Math.PI * 2);
      this.ctx.fill();

      // 核心亮点
      this.ctx.fillStyle = `hsla(${particle.hue}, 100%, 70%, ${particle.opacity * 1.5})`;
      this.ctx.beginPath();
      this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      this.ctx.fill();
    });

    // 连线效果
    this.particles.forEach((p1, i) => {
      this.particles.slice(i + 1).forEach(p2 => {
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 100) {
          this.ctx.strokeStyle = `rgba(212, 175, 55, ${(1 - distance / 100) * 0.15})`;
          this.ctx.lineWidth = 0.5;
          this.ctx.beginPath();
          this.ctx.moveTo(p1.x, p1.y);
          this.ctx.lineTo(p2.x, p2.y);
          this.ctx.stroke();
        }
      });
    });
  }

  animate() {
    this.update();
    this.draw();
    requestAnimationFrame(() => this.animate());
  }

  start() {
    this.animate();
  }
}

// 初始化粒子系统
let particleSystem;

function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  if (canvas && window.innerWidth > 768) {
    particleSystem = new ParticleSystem(canvas);
    particleSystem.start();
  }
}

// 页面加载后启动
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initParticles);
} else {
  initParticles();
}
