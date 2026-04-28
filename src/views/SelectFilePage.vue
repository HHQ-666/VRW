<template>
  <div class="select-file-page">
    <!-- Header -->
    <header class="header">
      <div class="container">
        <button class="btn btn-ghost" @click="handleBack">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M10 18L2 10L10 2M2 10H18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          返回首页
        </button>
      </div>
    </header>

    <!-- Main Content -->
    <main class="main-content">
      <div class="container container-narrow">
        <div class="upload-section animate-fade-in">
          <h1 class="page-title text-center mb-md">选择文件</h1>
          <p class="page-description text-center text-secondary mb-3xl">
            支持 PNG、JPG、MP4、MOV 等格式
          </p>

          <!-- Dropzone -->
          <div 
            class="dropzone"
            :class="{ 'is-dragging': isDragging }"
            @click="handleClickUpload"
            @drop.prevent="handleDrop"
            @dragover.prevent="handleDragOver"
            @dragenter.prevent="handleDragEnter"
            @dragleave.prevent="handleDragLeave"
          >
            <div class="dropzone-content">
              <div class="dropzone-icon mb-lg">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
                  <path d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              <h3 class="dropzone-title mb-sm">拖拽文件到这里</h3>
              <p class="dropzone-subtitle text-secondary mb-lg">或者</p>
              <button class="btn btn-primary">选择文件</button>
              <p class="dropzone-hint text-tertiary mt-lg">
                支持的格式: PNG, JPG, WebP, MP4, MOV
              </p>
            </div>

            <!-- Animated Border -->
            <div class="dropzone-border"></div>
          </div>

          <!-- File Input -->
          <input
            ref="fileInputRef"
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/quicktime"
            @change="handleFileSelect"
            style="display: none"
          />
        </div>

        <!-- Recent Files -->
        <div v-if="recentFiles.length > 0" class="recent-files mt-4xl animate-fade-in" style="animation-delay: 0.2s">
          <h2 class="recent-title mb-xl">最近处理的文件</h2>
          <div class="recent-grid">
            <div 
              v-for="file in recentFiles.slice(0, 4)" 
              :key="file.filename"
              class="recent-item"
              @click="handleReprocessFile(file)"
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

        <!-- Help Section -->
        <div class="help-section mt-3xl text-center animate-fade-in" style="animation-delay: 0.3s">
          <p class="text-secondary">
            需要帮助？查看我们的
            <a href="#" class="link" @click.prevent>使用指南</a>
          </p>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useFileStore } from '@/stores/fileStore'
import { uploadFile } from '@/utils/api'
import type { FileInfo } from '@/types'

const router = useRouter()
const fileStore = useFileStore()

const fileInputRef = ref<HTMLInputElement>()
const isDragging = ref(false)
const recentFiles = fileStore.recentFiles

function handleBack() {
  router.push('/')
}

function handleClickUpload() {
  fileInputRef.value?.click()
}

function handleDragOver(e: DragEvent) {
  e.dataTransfer!.dropEffect = 'copy'
}

function handleDragEnter() {
  isDragging.value = true
}

function handleDragLeave(e: DragEvent) {
  if (e.currentTarget === e.target) {
    isDragging.value = false
  }
}

function handleDrop(e: DragEvent) {
  isDragging.value = false
  const files = e.dataTransfer?.files
  if (files && files.length > 0) {
    processFile(files[0])
  }
}

function handleFileSelect(e: Event) {
  const target = e.target as HTMLInputElement
  const files = target.files
  if (files && files.length > 0) {
    processFile(files[0])
  }
}

async function processFile(file: File) {
  // Determine file type
  const isImage = file.type.startsWith('image/')
  const isVideo = file.type.startsWith('video/')
  
  if (!isImage && !isVideo) {
    alert('不支持的文件格式，请上传图片或视频文件')
    return
  }

  // Create file info
  const fileInfo: FileInfo = {
    file,
    name: file.name,
    type: isImage ? 'image' : 'video',
    size: file.size,
    url: URL.createObjectURL(file)
  }

  // Store file info
  fileStore.setCurrentFile(fileInfo)

  // Navigate to editor
  if (isImage) {
    router.push('/image-editor')
  } else {
    router.push('/video-editor')
  }
}

function handleReprocessFile(file: any) {
  // TODO: Implement reprocess functionality
  console.log('Reprocess file:', file)
}

function formatDate(date: Date): string {
  const now = new Date()
  const diff = now.getTime() - new Date(date).getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  
  if (days === 0) return '今天'
  if (days === 1) return '昨天'
  if (days < 7) return `${days} 天前`
  
  return new Date(date).toLocaleDateString('zh-CN')
}
</script>

<style scoped>
.select-file-page {
  min-height: 100vh;
  background: var(--color-background);
}

/* Header */
.header {
  padding: var(--spacing-xl) 0;
  border-bottom: 1px solid var(--color-divider);
}

/* Main Content */
.main-content {
  padding: var(--spacing-4xl) 0;
}

.page-title {
  font-size: var(--font-size-4xl);
  font-weight: var(--font-weight-bold);
}

.page-description {
  font-size: var(--font-size-lg);
}

/* Dropzone */
.dropzone {
  position: relative;
  padding: var(--spacing-4xl) var(--spacing-2xl);
  border: 2px dashed var(--color-border);
  border-radius: var(--radius-xl);
  background: var(--color-surface);
  cursor: pointer;
  transition: all var(--transition-base);
  overflow: hidden;
}

.dropzone:hover {
  border-color: var(--color-accent);
  background: var(--color-surface-elevated);
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}

.dropzone.is-dragging {
  border-color: var(--color-accent);
  background: rgba(0, 113, 227, 0.05);
  border-style: solid;
}

.dropzone.is-dragging .dropzone-border {
  opacity: 1;
}

.dropzone-content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.dropzone-icon {
  color: var(--color-accent);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-spring);
}

.dropzone:hover .dropzone-icon {
  transform: translateY(-4px) scale(1.1);
}

.dropzone-title {
  font-size: var(--font-size-2xl);
  font-weight: var(--font-weight-semibold);
}

.dropzone-subtitle {
  font-size: var(--font-size-base);
}

.dropzone-hint {
  font-size: var(--font-size-sm);
}

/* Animated Border */
.dropzone-border {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  opacity: 0;
  transition: opacity var(--transition-base);
  pointer-events: none;
}

.dropzone-border::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  border-radius: var(--radius-xl);
  padding: 2px;
  background: linear-gradient(135deg, var(--color-accent), #00a8ff, var(--color-accent));
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  animation: borderRotate 3s linear infinite;
}

@keyframes borderRotate {
  to {
    transform: rotate(360deg);
  }
}

/* Recent Files */
.recent-files {
  padding: var(--spacing-2xl);
  background: var(--color-surface);
  border-radius: var(--radius-lg);
}

.recent-title {
  font-size: var(--font-size-2xl);
  font-weight: var(--font-weight-semibold);
}

.recent-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: var(--spacing-md);
}

.recent-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-md);
  background: var(--color-background);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all var(--transition-base);
}

.recent-item:hover {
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
  margin-top: var(--spacing-xs);
}

/* Help Section */
.help-section {
  font-size: var(--font-size-base);
}

.link {
  color: var(--color-accent);
  text-decoration: none;
  font-weight: var(--font-weight-medium);
  transition: color var(--transition-fast);
}

.link:hover {
  color: var(--color-accent-hover);
  text-decoration: underline;
}

/* Responsive */
@media (max-width: 768px) {
  .main-content {
    padding: var(--spacing-2xl) 0;
  }
  
  .dropzone {
    padding: var(--spacing-2xl) var(--spacing-lg);
  }
  
  .recent-grid {
    grid-template-columns: 1fr;
  }
}
</style>

