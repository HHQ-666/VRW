<template>
  <div class="video-editor-page">
    <!-- Header -->
    <header class="header">
      <div class="container">
        <div class="header-left">
          <button class="btn btn-ghost" @click="handleBack">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M10 18L2 10L10 2M2 10H18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            返回
          </button>
          <h1 class="header-title">视频水印去除</h1>
        </div>
        <div class="header-right">
          <button class="btn btn-primary" @click="handleProcess" :disabled="watermarkRegions.length === 0">
            开始处理
          </button>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="main-content">
      <div class="container">
        <div class="editor-layout">
          <!-- Video Player Area -->
          <div class="video-area">
            <div class="video-container" ref="videoContainerRef">
              <video 
                v-if="currentFile"
                ref="videoRef"
                :src="currentFile.url"
                class="video-player"
                @loadedmetadata="handleVideoLoad"
                @timeupdate="handleTimeUpdate"
              ></video>

              <!-- Watermark Regions (similar to image editor) -->
              <div 
                v-for="region in visibleRegions"
                :key="region.id"
                class="watermark-region"
                :style="{
                  left: region.x + 'px',
                  top: region.y + 'px',
                  width: region.width + 'px',
                  height: region.height + 'px'
                }"
              >
                <div class="region-border"></div>
                <button class="region-delete" @click="handleDeleteRegion(region.id)">
                  <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                    <path d="M6 18L18 6M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                  </svg>
                </button>
              </div>

              <!-- Drawing Overlay -->
              <div 
                class="drawing-overlay"
                @click="handleVideoPlayPause"
              ></div>
            </div>

            <!-- Video Controls -->
            <div class="video-controls">
              <button class="control-btn" @click="handleVideoPlayPause">
                <svg v-if="!isPlaying" width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M5 3l14 7-14 7V3z" fill="currentColor"/>
                </svg>
                <svg v-else width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M6 4h4v12H6V4zM14 4h4v12h-4V4z" fill="currentColor"/>
                </svg>
              </button>
              <span class="time-display">{{ formatTime(currentTime) }} / {{ formatTime(duration) }}</span>
              <input 
                type="range"
                class="timeline-slider"
                v-model.number="currentTime"
                min="0"
                :max="duration"
                step="0.1"
                @input="handleSeek"
              />
            </div>

            <!-- Add Region Button -->
            <div class="action-bar">
              <button class="btn btn-secondary" @click="handleAddRegion">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M10 4v12m-6-6h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                </svg>
                添加水印区域
              </button>
            </div>
          </div>

          <!-- Settings Panel -->
          <div class="settings-panel">
            <!-- Same settings as ImageEditorPage -->
            <div class="panel-section">
              <h3 class="panel-title">去除设置</h3>
              
              <div class="setting-item">
                <label class="setting-label">去除模式</label>
                <select class="setting-select" v-model="settings.mode">
                  <option value="smart">智能填充</option>
                  <option value="blur">模糊处理</option>
                  <option value="transparent">透明化</option>
                  <option value="mosaic">马赛克</option>
                </select>
              </div>

              <div class="setting-item">
                <label class="setting-label">
                  处理强度
                  <span class="setting-value">{{ settings.intensity }}%</span>
                </label>
                <input 
                  type="range" 
                  class="setting-range"
                  v-model.number="settings.intensity"
                  min="0" 
                  max="100"
                />
              </div>

              <div class="setting-item">
                <label class="setting-label">
                  边缘羽化
                  <span class="setting-value">{{ settings.feather }}px</span>
                </label>
                <input 
                  type="range" 
                  class="setting-range"
                  v-model.number="settings.feather"
                  min="0" 
                  max="20"
                />
              </div>
            </div>

            <div class="panel-section">
              <h3 class="panel-title">水印区域 ({{ watermarkRegions.length }})</h3>
              
              <div v-if="watermarkRegions.length === 0" class="empty-state">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                  <path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <p>点击添加水印区域</p>
              </div>

              <div v-else class="regions-list">
                <div 
                  v-for="(region, index) in watermarkRegions"
                  :key="region.id"
                  class="region-item"
                >
                  <div class="region-number">{{ index + 1 }}</div>
                  <div class="region-details">
                    <p class="region-size">{{ Math.round(region.width) }} × {{ Math.round(region.height) }}px</p>
                    <p class="region-time">{{ formatTime(region.startTime || 0) }} - {{ formatTime(region.endTime || duration) }}</p>
                  </div>
                  <button class="region-remove" @click="handleDeleteRegion(region.id)">
                    <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                      <path d="M6 18L18 6M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- Add Region Modal -->
    <div v-if="showAddRegionModal" class="modal-overlay" @click="showAddRegionModal = false">
      <div class="modal-content" @click.stop>
        <h2 class="modal-title mb-lg">添加水印区域</h2>
        
        <div class="modal-body">
          <div class="setting-item">
            <label class="setting-label">X 坐标 (px)</label>
            <input type="number" class="input" v-model.number="newRegion.x" />
          </div>
          
          <div class="setting-item">
            <label class="setting-label">Y 坐标 (px)</label>
            <input type="number" class="input" v-model.number="newRegion.y" />
          </div>
          
          <div class="setting-item">
            <label class="setting-label">宽度 (px)</label>
            <input type="number" class="input" v-model.number="newRegion.width" />
          </div>
          
          <div class="setting-item">
            <label class="setting-label">高度 (px)</label>
            <input type="number" class="input" v-model.number="newRegion.height" />
          </div>
          
          <div class="setting-item">
            <label class="setting-label">开始时间 (秒)</label>
            <input type="number" class="input" v-model.number="newRegion.startTime" step="0.1" />
          </div>
          
          <div class="setting-item">
            <label class="setting-label">结束时间 (秒)</label>
            <input type="number" class="input" v-model.number="newRegion.endTime" step="0.1" />
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn btn-ghost" @click="showAddRegionModal = false">取消</button>
          <button class="btn btn-primary" @click="confirmAddRegion">确认</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useFileStore } from '@/stores/fileStore'
import type { WatermarkRegion } from '@/types'

const router = useRouter()
const fileStore = useFileStore()

const currentFile = computed(() => fileStore.currentFile)
const watermarkRegions = computed(() => fileStore.watermarkRegions)
const settings = computed(() => fileStore.settings)

const videoRef = ref<HTMLVideoElement>()
const videoContainerRef = ref<HTMLElement>()
const isPlaying = ref(false)
const currentTime = ref(0)
const duration = ref(0)

const showAddRegionModal = ref(false)
const newRegion = ref({
  x: 100,
  y: 100,
  width: 200,
  height: 100,
  startTime: 0,
  endTime: 0
})

// Compute visible regions based on current time
const visibleRegions = computed(() => {
  return watermarkRegions.value.filter(region => {
    const start = region.startTime || 0
    const end = region.endTime || duration.value
    return currentTime.value >= start && currentTime.value <= end
  })
})

function handleBack() {
  router.push('/select')
}

function handleVideoLoad() {
  if (videoRef.value) {
    duration.value = videoRef.value.duration
    newRegion.value.endTime = duration.value
  }
}

function handleTimeUpdate() {
  if (videoRef.value) {
    currentTime.value = videoRef.value.currentTime
  }
}

function handleVideoPlayPause() {
  if (!videoRef.value) return
  
  if (videoRef.value.paused) {
    videoRef.value.play()
    isPlaying.value = true
  } else {
    videoRef.value.pause()
    isPlaying.value = false
  }
}

function handleSeek() {
  if (videoRef.value) {
    videoRef.value.currentTime = currentTime.value
  }
}

function handleAddRegion() {
  newRegion.value = {
    x: 100,
    y: 100,
    width: 200,
    height: 100,
    startTime: currentTime.value,
    endTime: duration.value
  }
  showAddRegionModal.value = true
}

function confirmAddRegion() {
  const region: WatermarkRegion = {
    id: Date.now().toString(),
    ...newRegion.value
  }
  fileStore.addWatermarkRegion(region)
  showAddRegionModal.value = false
}

function handleDeleteRegion(regionId: string) {
  fileStore.removeWatermarkRegion(regionId)
}

function handleProcess() {
  if (watermarkRegions.value.length === 0) {
    alert('请先添加水印区域')
    return
  }
  router.push('/processing')
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

onUnmounted(() => {
  if (videoRef.value) {
    videoRef.value.pause()
  }
})
</script>

<style scoped>
/* Inherit most styles from ImageEditorPage */
.video-editor-page {
  min-height: 100vh;
  background: var(--color-background);
  display: flex;
  flex-direction: column;
}

.header {
  padding: var(--spacing-lg) 0;
  border-bottom: 1px solid var(--color-divider);
  background: var(--color-surface-elevated);
}

.header .container {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-left {
  display: flex;
  align-items: center;
  gap: var(--spacing-lg);
}

.header-title {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
}

.main-content {
  flex: 1;
  padding: var(--spacing-xl) 0;
  overflow: hidden;
}

.editor-layout {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: var(--spacing-xl);
  height: calc(100vh - 140px);
}

/* Video Area */
.video-area {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.video-container {
  position: relative;
  flex: 1;
  background: #000;
  border-radius: var(--radius-lg);
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.video-player {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.watermark-region {
  position: absolute;
  border: 2px solid var(--color-error);
  background: rgba(255, 59, 48, 0.2);
  z-index: 10;
}

.region-border {
  position: absolute;
  inset: 0;
  border: 2px dashed rgba(255, 255, 255, 0.5);
}

.region-delete {
  position: absolute;
  top: -12px;
  right: -12px;
  width: 24px;
  height: 24px;
  background: var(--color-error);
  border: 2px solid white;
  border-radius: 50%;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all var(--transition-fast);
  z-index: 12;
}

.region-delete:hover {
  transform: scale(1.1);
}

.drawing-overlay {
  position: absolute;
  inset: 0;
  z-index: 8;
  cursor: pointer;
}

/* Video Controls */
.video-controls {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-md);
  background: var(--color-surface);
  border-radius: var(--radius-md);
}

.control-btn {
  width: 40px;
  height: 40px;
  border: none;
  background: var(--color-accent);
  color: white;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-fast);
  flex-shrink: 0;
}

.control-btn:hover {
  background: var(--color-accent-hover);
  transform: scale(1.05);
}

.time-display {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  white-space: nowrap;
}

.timeline-slider {
  flex: 1;
  height: 6px;
  -webkit-appearance: none;
  appearance: none;
  background: var(--color-border);
  border-radius: 3px;
  outline: none;
}

.timeline-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 16px;
  height: 16px;
  background: var(--color-accent);
  border-radius: 50%;
  cursor: pointer;
}

/* Action Bar */
.action-bar {
  display: flex;
  justify-content: center;
}

/* Settings Panel - reuse styles from ImageEditorPage */
.settings-panel {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-xl);
  overflow-y: auto;
}

.panel-section {
  padding: var(--spacing-xl);
  background: var(--color-surface);
  border-radius: var(--radius-lg);
}

.panel-title {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  margin-bottom: var(--spacing-lg);
}

.setting-item {
  margin-bottom: var(--spacing-lg);
}

.setting-item:last-child {
  margin-bottom: 0;
}

.setting-label {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--spacing-sm);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  color: var(--color-text-secondary);
}

.setting-value {
  color: var(--color-accent);
}

.setting-select {
  width: 100%;
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-background);
  font-size: var(--font-size-sm);
  color: var(--color-text-primary);
  cursor: pointer;
}

.setting-range {
  width: 100%;
  height: 4px;
  -webkit-appearance: none;
  appearance: none;
  background: var(--color-border);
  border-radius: 2px;
  outline: none;
}

.setting-range::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 16px;
  height: 16px;
  background: var(--color-accent);
  border-radius: 50%;
  cursor: pointer;
}

.empty-state {
  text-align: center;
  padding: var(--spacing-2xl);
  color: var(--color-text-tertiary);
}

.empty-state svg {
  margin-bottom: var(--spacing-md);
  opacity: 0.5;
}

.empty-state p {
  font-size: var(--font-size-sm);
}

.regions-list {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
}

.region-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-md);
  background: var(--color-background);
  border-radius: var(--radius-md);
}

.region-number {
  width: 32px;
  height: 32px;
  background: var(--color-accent);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  flex-shrink: 0;
}

.region-details {
  flex: 1;
  min-width: 0;
}

.region-size,
.region-time {
  font-size: var(--font-size-sm);
}

.region-time {
  color: var(--color-text-tertiary);
  margin-top: 2px;
}

.region-remove {
  width: 28px;
  height: 28px;
  border: none;
  background: transparent;
  color: var(--color-error);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

/* Modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.2s ease-out;
}

.modal-content {
  width: 90%;
  max-width: 500px;
  background: var(--color-surface-elevated);
  border-radius: var(--radius-lg);
  padding: var(--spacing-2xl);
  box-shadow: var(--shadow-xl);
  animation: scaleIn 0.3s ease-out;
}

.modal-title {
  font-size: var(--font-size-2xl);
  font-weight: var(--font-weight-bold);
}

.modal-body {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--spacing-md);
  margin-top: var(--spacing-xl);
}

/* Responsive */
@media (max-width: 1024px) {
  .editor-layout {
    grid-template-columns: 1fr;
    height: auto;
  }
}
</style>

