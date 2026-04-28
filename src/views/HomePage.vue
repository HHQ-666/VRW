<template>
  <div class="home-page">
    <!-- Hero Section -->
    <section class="hero">
      <div class="container">
        <div class="hero-content animate-fade-in">
          <h1 class="hero-title mb-lg">
            轻松去除<br />图片和视频水印
          </h1>
          <p class="hero-subtitle text-secondary mb-2xl">
            简单、快速、高质量的水印去除工具<br />
            无需注册，完全免费使用
          </p>
          <button class="btn btn-primary btn-lg" @click="handleGetStarted">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M10 2v16m0 0l-6-6m6 6l6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            开始使用
          </button>
        </div>
        
        <!-- Hero Image/Animation -->
        <div class="hero-visual animate-scale-in">
          <div class="visual-card">
            <div class="visual-placeholder">
              <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
                <rect x="20" y="20" width="80" height="80" rx="12" stroke="currentColor" stroke-width="2" opacity="0.3"/>
                <rect x="30" y="30" width="60" height="60" rx="8" fill="currentColor" opacity="0.1"/>
                <path d="M45 60L55 70L75 50" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Features Section -->
    <section class="features py-4xl">
      <div class="container">
        <h2 class="section-title text-center mb-3xl">核心功能</h2>
        
        <div class="features-grid">
          <div class="feature-card animate-fade-in" style="animation-delay: 0.1s">
            <div class="feature-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <h3 class="feature-title mb-sm">图片水印去除</h3>
            <p class="feature-description text-secondary">
              支持 PNG、JPG、WebP 等格式<br />
              智能识别并去除水印
            </p>
          </div>

          <div class="feature-card animate-fade-in" style="animation-delay: 0.2s">
            <div class="feature-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                <path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <h3 class="feature-title mb-sm">视频水印去除</h3>
            <p class="feature-description text-secondary">
              支持 MP4、MOV 等格式<br />
              精确控制水印区域和时间
            </p>
          </div>

          <div class="feature-card animate-fade-in" style="animation-delay: 0.3s">
            <div class="feature-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                <path d="M13 10V3L4 14h7v7l9-11h-7z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
            </div>
            <h3 class="feature-title mb-sm">快速处理</h3>
            <p class="feature-description text-secondary">
              高性能处理引擎<br />
              快速完成水印去除任务
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- How It Works Section -->
    <section class="how-it-works py-4xl">
      <div class="container container-narrow">
        <h2 class="section-title text-center mb-3xl">如何使用</h2>
        
        <div class="steps">
          <div class="step animate-fade-in" style="animation-delay: 0.1s">
            <div class="step-number">1</div>
            <div class="step-content">
              <h3 class="step-title mb-sm">上传文件</h3>
              <p class="step-description text-secondary">
                点击或拖拽上传需要处理的图片或视频文件
              </p>
            </div>
          </div>

          <div class="step-divider"></div>

          <div class="step animate-fade-in" style="animation-delay: 0.2s">
            <div class="step-number">2</div>
            <div class="step-content">
              <h3 class="step-title mb-sm">标记水印</h3>
              <p class="step-description text-secondary">
                在编辑页面框选需要去除的水印区域
              </p>
            </div>
          </div>

          <div class="step-divider"></div>

          <div class="step animate-fade-in" style="animation-delay: 0.3s">
            <div class="step-number">3</div>
            <div class="step-content">
              <h3 class="step-title mb-sm">下载文件</h3>
              <p class="step-description text-secondary">
                等待处理完成，下载无水印的高质量文件
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="cta py-4xl">
      <div class="container text-center">
        <h2 class="cta-title mb-lg">准备好开始了吗？</h2>
        <p class="cta-description text-secondary mb-2xl">
          立即使用我们的工具，轻松去除图片和视频水印
        </p>
        <button class="btn btn-primary btn-lg" @click="handleGetStarted">
          免费开始使用
        </button>
      </div>
    </section>

    <!-- Footer -->
    <footer class="footer">
      <div class="container">
        <div class="footer-content">
          <p class="text-tertiary">© 2025 水印去除工具. All rights reserved.</p>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

function handleGetStarted() {
  router.push('/select')
}
</script>

<style scoped>
.home-page {
  min-height: 100vh;
  background: var(--color-background);
}

/* Hero Section */
.hero {
  min-height: 90vh;
  display: flex;
  align-items: center;
  padding: var(--spacing-4xl) 0;
  background: linear-gradient(180deg, var(--color-background) 0%, var(--color-surface) 100%);
}

.hero .container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--spacing-4xl);
  align-items: center;
}

.hero-content {
  max-width: 600px;
}

.hero-title {
  font-size: var(--font-size-6xl);
  font-weight: var(--font-weight-black);
  line-height: var(--line-height-tight);
  letter-spacing: var(--letter-spacing-tight);
  background: linear-gradient(135deg, var(--color-text-primary) 0%, var(--color-text-secondary) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-subtitle {
  font-size: var(--font-size-xl);
  line-height: var(--line-height-relaxed);
}

.hero-visual {
  display: flex;
  justify-content: center;
  align-items: center;
}

.visual-card {
  width: 100%;
  max-width: 500px;
  aspect-ratio: 1;
  background: var(--color-surface-elevated);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-xl);
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.visual-card::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: conic-gradient(
    from 0deg,
    transparent 0deg,
    rgba(0, 113, 227, 0.1) 90deg,
    transparent 180deg
  );
  animation: rotate 10s linear infinite;
}

@keyframes rotate {
  to {
    transform: rotate(360deg);
  }
}

.visual-placeholder {
  color: var(--color-text-tertiary);
  position: relative;
  z-index: 1;
}

/* Features Section */
.features {
  background: var(--color-background);
}

.section-title {
  font-size: var(--font-size-4xl);
  font-weight: var(--font-weight-bold);
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: var(--spacing-2xl);
}

.feature-card {
  padding: var(--spacing-2xl);
  text-align: center;
  border-radius: var(--radius-lg);
  transition: all var(--transition-base);
}

.feature-card:hover {
  background: var(--color-surface);
  transform: translateY(-4px);
}

.feature-icon {
  width: 80px;
  height: 80px;
  margin: 0 auto var(--spacing-lg);
  background: var(--color-surface);
  border-radius: var(--radius-xl);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-accent);
  transition: all var(--transition-base);
}

.feature-card:hover .feature-icon {
  background: var(--color-accent);
  color: white;
  transform: scale(1.1);
}

.feature-title {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
}

.feature-description {
  font-size: var(--font-size-base);
  line-height: var(--line-height-relaxed);
}

/* How It Works Section */
.how-it-works {
  background: var(--color-surface);
}

.steps {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.step {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: var(--spacing-xl);
  align-items: start;
  padding: var(--spacing-xl) 0;
}

.step-number {
  width: 60px;
  height: 60px;
  background: var(--color-accent);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--font-size-2xl);
  font-weight: var(--font-weight-bold);
  flex-shrink: 0;
}

.step-content {
  padding-top: var(--spacing-sm);
}

.step-title {
  font-size: var(--font-size-2xl);
  font-weight: var(--font-weight-semibold);
}

.step-description {
  font-size: var(--font-size-lg);
  line-height: var(--line-height-relaxed);
}

.step-divider {
  width: 2px;
  height: 40px;
  background: var(--color-divider);
  margin-left: 29px;
}

/* CTA Section */
.cta {
  background: linear-gradient(135deg, var(--color-accent) 0%, #0051a8 100%);
  color: white;
}

.cta-title {
  font-size: var(--font-size-4xl);
  font-weight: var(--font-weight-bold);
  color: white;
}

.cta-description {
  font-size: var(--font-size-xl);
  color: rgba(255, 255, 255, 0.9);
}

.cta .btn-primary {
  background: white;
  color: var(--color-accent);
}

.cta .btn-primary:hover {
  background: rgba(255, 255, 255, 0.95);
}

/* Footer */
.footer {
  padding: var(--spacing-2xl) 0;
  background: var(--color-background);
  border-top: 1px solid var(--color-divider);
}

.footer-content {
  text-align: center;
  font-size: var(--font-size-sm);
}

/* Responsive */
@media (max-width: 768px) {
  .hero .container {
    grid-template-columns: 1fr;
    gap: var(--spacing-2xl);
  }
  
  .hero-content {
    text-align: center;
  }
  
  .hero-title {
    font-size: var(--font-size-4xl);
  }
  
  .hero-subtitle {
    font-size: var(--font-size-lg);
  }
  
  .features-grid {
    grid-template-columns: 1fr;
  }
  
  .step {
    grid-template-columns: 1fr;
    text-align: center;
  }
  
  .step-number {
    margin: 0 auto;
  }
  
  .step-divider {
    display: none;
  }
}
</style>

