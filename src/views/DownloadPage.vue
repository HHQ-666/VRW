<template>
  <div class="download-page">
    <div class="container">
      <div class="download-content animate-fade-in">
        <!-- Header -->
        <div class="page-header mb-3xl">
          <button class="btn btn-ghost" @click="handleBack">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M10 18L2 10L10 2M2 10H18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            返回首页
          </button>
        </div>

        <!-- Main Section -->
        <div class="main-section">
          <div class="result-card animate-scale-in">
            <!-- Preview -->
            <div class="preview-container">
              <img 
                v-if="processedFile && currentFile?.type === 'image'"
                :src="processedFile.url" 
                alt="处理结果"
                class="preview-image"
              />
              <video 
                v-else-if="processedFile && currentFile?.type === 'video'"
                :src="processedFile.url"
                controls
                class="preview-video"
              ></video>
            </div>

            <!-- Info -->
            <div class="result-info">
              <div class="success-badge mb-lg">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
                  <path d="M9 12l2 2 4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <span>处理完成</span>
              </div>

              <h1 class="result-title mb-md">{{ processedFile?.filename }}</h1>
              <p class="result-meta text-secondary mb-2xl">
                文件大小: {{ formatFileSize(processedFile?.size || 0) }} • 
                处理时间: {{ formatDate(processedFile?.processedAt) }}
              </p>

              <!-- Actions -->
              <div class="action-buttons mb-xl">
                <button class="btn btn-primary btn-lg" @click="handleDownload">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <path d="M10 3v10m0 0l-4-4m4 4l4-4M3 17h14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                  下载文件
                </button>
              </div>

              <div class="secondary-actions">
                <button class="btn btn-secondary" @click="handleNewFile">
                  继续处理新文件
                </button>
              </div>
            </div>
          </div>

          <!-- Share Section -->
          <div class="share-section mt-2xl">
            <p class="share-title text-center mb-lg">分享给朋友</p>
            <div class="share-buttons">
              <button class="share-btn" @click="handleShare('wechat')">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8.5 12a1.5 1.5 0 100-3 1.5 1.5 0 000 3zm7 0a1.5 1.5 0 100-3 1.5 1.5 0 000 3zm3.5 5c-2 2-5 3-8 3s-6-1-8-3a2 2 0 012-2h12a2 2 0 012 2z"/>
                </svg>
              </button>
              <button class="share-btn" @click="handleShare('twitter')">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/>
                </svg>
              </button>
              <button class="share-btn" @click="handleShare('link')">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </button>
            </div>
          </div>
        </div>

        <!-- Recent Files -->
        <div v-if="recentFiles.length > 1" class="recent-section mt-4xl">
          <h2 class="section-title mb-xl">最近处理</h2>
          <div class="recent-grid">
            <div 
              v-for="file in recentFiles.slice(1, 5)"
              :key="file.filename"
              class="recent-card"
            >
              <div class="recent-thumbnail">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                  <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              <div class="recent-info">
                <p class="recent-name">{{ file.filename }}</p>
                <p class="recent-date text-tertiary">{{ formatDate(file.processedAt) }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useFileStore } from '@/stores/fileStore'

const router = useRouter()
const fileStore = useFileStore()

const currentFile = computed(() => fileStore.currentFile)
const processedFile = computed(() => fileStore.processedFile)
const recentFiles = computed(() => fileStore.recentFiles)

function handleBack() {
  router.push('/')
}

function handleDownload() {
  if (!processedFile.value) return
  
  // In real app, trigger download
  const link = document.createElement('a')
  link.href = processedFile.value.url
  link.download = processedFile.value.filename
  link.click()
  
  // Show success message
  alert('下载已开始')
}

function handleNewFile() {
  fileStore.reset()
  router.push('/select')
}

function handleShare(platform: string) {
  // Implement sharing logic
  console.log('Share to:', platform)
  alert(`分享到 ${platform} 功能开发中...`)
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

function formatDate(date: Date | undefined): string {
  if (!date) return ''
  const now = new Date()
  const target = new Date(date)
  const diff = now.getTime() - target.getTime()
  const hours = Math.floor(diff / (1000 * 60 * 60))
  
  if (hours < 1) return '刚刚'
  if (hours < 24) return `${hours} 小时前`
  
  return target.toLocaleDateString('zh-CN')
}
</script>

<style scoped>
.download-page {
  min-height: 100vh;
  background: var(--color-background);
  padding: var(--spacing-2xl) 0;
}

.download-content {
  max-width: 900px;
  margin: 0 auto;
}

/* Header */
.page-header {
  display: flex;
  justify-content: flex-start;
}

/* Main Section */
.main-section {
  margin-bottom: var(--spacing-4xl);
}

.result-card {
  background: var(--color-surface-elevated);
  border-radius: var(--radius-xl);
  overflow: hidden;
  box-shadow: var(--shadow-lg);
}

.preview-container {
  width: 100%;
  aspect-ratio: 16/9;
  background: var(--color-surface);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.preview-image,
.preview-video {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.result-info {
  padding: var(--spacing-3xl);
  text-align: center;
}

.success-badge {
  display: inline-flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm) var(--spacing-lg);
  background: rgba(52, 199, 89, 0.1);
  color: var(--color-success);
  border-radius: var(--radius-full);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
}

.result-title {
  font-size: var(--font-size-3xl);
  font-weight: var(--font-weight-bold);
}

.result-meta {
  font-size: var(--font-size-base);
}

.action-buttons {
  display: flex;
  justify-content: center;
}

.secondary-actions {
  display: flex;
  justify-content: center;
}

/* Share Section */
.share-section {
  text-align: center;
  padding: var(--spacing-xl);
  background: var(--color-surface);
  border-radius: var(--radius-lg);
}

.share-title {
  font-size: var(--font-size-base);
  font-weight: var(--font-weight-medium);
  color: var(--color-text-secondary);
}

.share-buttons {
  display: flex;
  justify-content: center;
  gap: var(--spacing-md);
}

.share-btn {
  width: 48px;
  height: 48px;
  border: none;
  background: var(--color-surface-elevated);
  color: var(--color-text-secondary);
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-base);
}

.share-btn:hover {
  background: var(--color-accent);
  color: white;
  transform: translateY(-2px) scale(1.05);
}

/* Recent Section */
.recent-section {
  padding: var(--spacing-2xl);
  background: var(--color-surface);
  border-radius: var(--radius-lg);
}

.section-title {
  font-size: var(--font-size-2xl);
  font-weight: var(--font-weight-semibold);
}

.recent-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: var(--spacing-md);
}

.recent-card {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-md);
  background: var(--color-background);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--transition-base);
}

.recent-card:hover {
  background: var(--color-surface-elevated);
  box-shadow: var(--shadow-sm);
  transform: translateY(-1px);
}

.recent-thumbnail {
  width: 48px;
  height: 48px;
  background: var(--color-surface);
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-text-secondary);
  flex-shrink: 0;
}

.recent-info {
  flex: 1;
  min-width: 0;
}

.recent-name {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.recent-date {
  font-size: var(--font-size-xs);
  margin-top: 2px;
}

/* Responsive */
@media (max-width: 768px) {
  .download-page {
    padding: var(--spacing-lg) 0;
  }
  
  .result-info {
    padding: var(--spacing-xl);
  }
  
  .result-title {
    font-size: var(--font-size-2xl);
  }
  
  .recent-grid {
    grid-template-columns: 1fr;
  }
}
</style>

