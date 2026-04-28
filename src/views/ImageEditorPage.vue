<template>
  <div class="image-editor-page">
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
          <h1 class="header-title">图片水印去除</h1>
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
          <!-- Canvas Area -->
          <div class="canvas-area">
            <div class="canvas-container" ref="canvasContainerRef">
              <img 
                v-if="currentFile"
                ref="imageRef"
                :src="currentFile.url" 
                alt="Preview"
                class="preview-image"
                @load="handleImageLoad"
              />
              
              <!-- Watermark Regions -->
              <div 
                v-for="region in watermarkRegions"
                :key="region.id"
                class="watermark-region"
                :style="{
                  left: getDisplayX(region) + 'px',
                  top: getDisplayY(region) + 'px',
                  width: getDisplayWidth(region) + 'px',
                  height: getDisplayHeight(region) + 'px'
                }"
                @mousedown="handleRegionMouseDown(region.id, $event)"
              >
                <div class="region-border"></div>
                <div class="region-handles">
                  <div class="handle handle-nw" @mousedown.stop="handleHandleMouseDown(region.id, 'nw', $event)"></div>
                  <div class="handle handle-ne" @mousedown.stop="handleHandleMouseDown(region.id, 'ne', $event)"></div>
                  <div class="handle handle-sw" @mousedown.stop="handleHandleMouseDown(region.id, 'sw', $event)"></div>
                  <div class="handle handle-se" @mousedown.stop="handleHandleMouseDown(region.id, 'se', $event)"></div>
                </div>
                <button class="region-delete" @click="handleDeleteRegion(region.id)">
                  <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                    <path d="M6 18L18 6M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                  </svg>
                </button>
              </div>

              <!-- Selection Box (while drawing) -->
              <div 
                v-if="isDrawing"
                class="selection-box"
                :style="{
                  left: Math.min(selectionStart.x, selectionEnd.x) + 'px',
                  top: Math.min(selectionStart.y, selectionEnd.y) + 'px',
                  width: Math.abs(selectionEnd.x - selectionStart.x) + 'px',
                  height: Math.abs(selectionEnd.y - selectionStart.y) + 'px'
                }"
              ></div>

              <!-- Drawing Overlay -->
              <div 
                class="drawing-overlay"
                @mousedown="handleCanvasMouseDown"
                @mousemove="handleCanvasMouseMove"
                @mouseup="handleCanvasMouseUp"
                @mouseleave="handleCanvasMouseUp"
              ></div>
            </div>

            <div class="canvas-toolbar">
              <button class="tool-btn" :class="{ active: currentTool === 'select' }" @click="currentTool = 'select'">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M3 3l14 8-6 1-1 6-7-15z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
                </svg>
              </button>
              <button class="tool-btn" :class="{ active: currentTool === 'draw' }" @click="currentTool = 'draw'">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M4 16L16 4M16 4H10M16 4V10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </button>
              <div class="tool-divider"></div>
              <button class="tool-btn" @click="handleClearRegions">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M6 18L18 6M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                </svg>
              </button>
            </div>
          </div>

          <!-- Settings Panel -->
          <div class="settings-panel">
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

              <div class="setting-item">
                <label class="setting-checkbox">
                  <input type="checkbox" v-model="settings.autoDetect" />
                  <span>自动检测相似区域</span>
                </label>
              </div>

              <div class="setting-item">
                <label class="setting-checkbox">
                  <input type="checkbox" v-model="settings.preserveQuality" />
                  <span>保持原始质量</span>
                </label>
              </div>
            </div>

            <div class="panel-section">
              <h3 class="panel-title">水印区域 ({{ watermarkRegions.length }})</h3>
              
              <div v-if="watermarkRegions.length === 0" class="empty-state">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                  <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <p>在图片上框选水印区域</p>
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
                    <p class="region-position">位置: {{ Math.round(region.x) }}, {{ Math.round(region.y) }}</p>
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
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useFileStore } from '@/stores/fileStore'
import type { WatermarkRegion } from '@/types'

const router = useRouter()
const fileStore = useFileStore()

const currentFile = computed(() => fileStore.currentFile)
const watermarkRegions = computed(() => fileStore.watermarkRegions)
const settings = computed(() => fileStore.settings)

const canvasContainerRef = ref<HTMLElement>()
const currentTool = ref<'select' | 'draw'>('draw')
const isDrawing = ref(false)
const isDragging = ref(false)
const isResizing = ref(false)
const activeRegionId = ref<string | null>(null)
const resizeHandle = ref<string | null>(null)

const imageRef = ref<HTMLImageElement>()
const selectionStart = ref({ x: 0, y: 0 })
const selectionEnd = ref({ x: 0, y: 0 })
const dragStart = ref({ x: 0, y: 0 })

function handleBack() {
  router.push('/select')
}

function handleImageLoad() {
  // Image loaded, ready to start
}

function handleCanvasMouseDown(e: MouseEvent) {
  if (currentTool.value !== 'draw' || !canvasContainerRef.value) return
  
  const rect = canvasContainerRef.value.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  
  isDrawing.value = true
  selectionStart.value = { x, y }
  selectionEnd.value = { x, y }
}

function handleCanvasMouseMove(e: MouseEvent) {
  if (!isDrawing.value || !canvasContainerRef.value) return
  
  const rect = canvasContainerRef.value.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  
  selectionEnd.value = { x, y }
}

function handleCanvasMouseUp() {
  if (!isDrawing.value) return
  
  isDrawing.value = false
  
  const width = Math.abs(selectionEnd.value.x - selectionStart.value.x)
  const height = Math.abs(selectionEnd.value.y - selectionStart.value.y)
  
  // Only add region if selection is large enough
  if (width > 5 && height > 5 && imageRef.value && canvasContainerRef.value) {
    const img = imageRef.value
    const container = canvasContainerRef.value
    
    // Get the actual position of the image within the container
    // Since it's object-fit: contain and flex centered
    const containerRect = container.getBoundingClientRect()
    const imgRect = img.getBoundingClientRect()
    
    // Offset relative to the image itself
    const offsetX = Math.min(selectionStart.value.x, selectionEnd.value.x) - (imgRect.left - containerRect.left)
    const offsetY = Math.min(selectionStart.value.y, selectionEnd.value.y) - (imgRect.top - containerRect.top)
    
    // Scale factor
    const scaleX = img.naturalWidth / imgRect.width
    const scaleY = img.naturalHeight / imgRect.height
    
    const region: WatermarkRegion = {
      id: Date.now().toString(),
      x: offsetX * scaleX,
      y: offsetY * scaleY,
      width: width * scaleX,
      height: height * scaleY
    }
    
    fileStore.addWatermarkRegion(region)
  }
  
  selectionStart.value = { x: 0, y: 0 }
  selectionEnd.value = { x: 0, y: 0 }
}

function handleRegionMouseDown(regionId: string, e: MouseEvent) {
  if (currentTool.value !== 'select') return
  
  e.stopPropagation()
  isDragging.value = true
  activeRegionId.value = regionId
  dragStart.value = { x: e.clientX, y: e.clientY }
  
  document.addEventListener('mousemove', handleRegionDrag)
  document.addEventListener('mouseup', handleRegionDragEnd)
}

function handleRegionDrag(e: MouseEvent) {
  if (!isDragging.value || !activeRegionId.value) return
  
  const dx = e.clientX - dragStart.value.x
  const dy = e.clientY - dragStart.value.y
  
  const region = watermarkRegions.value.find(r => r.id === activeRegionId.value)
  if (region && imageRef.value && canvasContainerRef.value) {
    const img = imageRef.value
    const imgRect = img.getBoundingClientRect()
    const scaleX = img.naturalWidth / imgRect.width
    const scaleY = img.naturalHeight / imgRect.height

    fileStore.updateWatermarkRegion(activeRegionId.value, {
      x: region.x + dx * scaleX,
      y: region.y + dy * scaleY
    })
  }
  
  dragStart.value = { x: e.clientX, y: e.clientY }
}

function handleRegionDragEnd() {
  isDragging.value = false
  activeRegionId.value = null
  document.removeEventListener('mousemove', handleRegionDrag)
  document.removeEventListener('mouseup', handleRegionDragEnd)
}

function handleHandleMouseDown(regionId: string, handle: string, e: MouseEvent) {
  e.stopPropagation()
  isResizing.value = true
  activeRegionId.value = regionId
  resizeHandle.value = handle
  dragStart.value = { x: e.clientX, y: e.clientY }
  
  document.addEventListener('mousemove', handleRegionResize)
  document.addEventListener('mouseup', handleRegionResizeEnd)
}

function handleRegionResize(e: MouseEvent) {
  if (!isResizing.value || !activeRegionId.value || !resizeHandle.value) return
  
  const dx = e.clientX - dragStart.value.x
  const dy = e.clientY - dragStart.value.y
  
  const region = watermarkRegions.value.find(r => r.id === activeRegionId.value)
  if (!region) return
  
  const updates: Partial<WatermarkRegion> = {}
  
  const img = imageRef.value
  if (!img) return
  const imgRect = img.getBoundingClientRect()
  const scaleX = img.naturalWidth / imgRect.width
  const scaleY = img.naturalHeight / imgRect.height
  
  const dxScaled = dx * scaleX
  const dyScaled = dy * scaleY
  
  switch (resizeHandle.value) {
    case 'nw':
      updates.x = region.x + dxScaled
      updates.y = region.y + dyScaled
      updates.width = region.width - dxScaled
      updates.height = region.height - dyScaled
      break
    case 'ne':
      updates.y = region.y + dyScaled
      updates.width = region.width + dxScaled
      updates.height = region.height - dyScaled
      break
    case 'sw':
      updates.x = region.x + dxScaled
      updates.width = region.width - dxScaled
      updates.height = region.height + dyScaled
      break
    case 'se':
      updates.width = region.width + dxScaled
      updates.height = region.height + dyScaled
      break
  }
  
  fileStore.updateWatermarkRegion(activeRegionId.value, updates)
  dragStart.value = { x: e.clientX, y: e.clientY }
}

function handleRegionResizeEnd() {
  isResizing.value = false
  activeRegionId.value = null
  resizeHandle.value = null
  document.removeEventListener('mousemove', handleRegionResize)
  document.removeEventListener('mouseup', handleRegionResizeEnd)
}

function handleDeleteRegion(regionId: string) {
  fileStore.removeWatermarkRegion(regionId)
}

function getDisplayX(region: WatermarkRegion) {
  if (!imageRef.value || !canvasContainerRef.value) return region.x
  const img = imageRef.value
  const container = canvasContainerRef.value
  const containerRect = container.getBoundingClientRect()
  const imgRect = img.getBoundingClientRect()
  const scaleX = imgRect.width / img.naturalWidth
  return region.x * scaleX + (imgRect.left - containerRect.left)
}

function getDisplayY(region: WatermarkRegion) {
  if (!imageRef.value || !canvasContainerRef.value) return region.y
  const img = imageRef.value
  const container = canvasContainerRef.value
  const containerRect = container.getBoundingClientRect()
  const imgRect = img.getBoundingClientRect()
  const scaleY = imgRect.height / img.naturalHeight
  return region.y * scaleY + (imgRect.top - containerRect.top)
}

function getDisplayWidth(region: WatermarkRegion) {
  if (!imageRef.value) return region.width
  const img = imageRef.value
  const imgRect = img.getBoundingClientRect()
  const scaleX = imgRect.width / img.naturalWidth
  return region.width * scaleX
}

function getDisplayHeight(region: WatermarkRegion) {
  if (!imageRef.value) return region.height
  const img = imageRef.value
  const imgRect = img.getBoundingClientRect()
  const scaleY = imgRect.height / img.naturalHeight
  return region.height * scaleY
}

function handleClearRegions() {
  if (confirm('确定要清除所有水印区域吗？')) {
    fileStore.clearWatermarkRegions()
  }
}

function handleProcess() {
  if (watermarkRegions.value.length === 0) {
    alert('请先选择水印区域')
    return
  }
  router.push('/processing')
}

onUnmounted(() => {
  document.removeEventListener('mousemove', handleRegionDrag)
  document.removeEventListener('mouseup', handleRegionDragEnd)
  document.removeEventListener('mousemove', handleRegionResize)
  document.removeEventListener('mouseup', handleRegionResizeEnd)
})
</script>

<style scoped>
.image-editor-page {
  min-height: 100vh;
  background: var(--color-background);
  display: flex;
  flex-direction: column;
}

/* Header */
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

/* Main Content */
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

/* Canvas Area */
.canvas-area {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  padding: var(--spacing-lg);
  overflow: hidden;
}

.canvas-container {
  position: relative;
  flex: 1;
  background: var(--color-background);
  border-radius: var(--radius-md);
  overflow: auto;
  display: flex;
  align-items: center;
  justify-content: center;
}

.preview-image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  user-select: none;
  pointer-events: none;
}

/* Watermark Regions */
.watermark-region {
  position: absolute;
  border: 2px solid var(--color-accent);
  background: rgba(0, 113, 227, 0.1);
  cursor: move;
  z-index: 10;
}

.region-border {
  position: absolute;
  inset: 0;
  border: 2px dashed rgba(255, 255, 255, 0.5);
}

.region-handles {
  position: absolute;
  inset: 0;
}

.handle {
  position: absolute;
  width: 12px;
  height: 12px;
  background: white;
  border: 2px solid var(--color-accent);
  border-radius: 50%;
  z-index: 11;
}

.handle-nw { top: -6px; left: -6px; cursor: nw-resize; }
.handle-ne { top: -6px; right: -6px; cursor: ne-resize; }
.handle-sw { bottom: -6px; left: -6px; cursor: sw-resize; }
.handle-se { bottom: -6px; right: -6px; cursor: se-resize; }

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

/* Selection Box */
.selection-box {
  position: absolute;
  border: 2px dashed var(--color-accent);
  background: rgba(0, 113, 227, 0.1);
  pointer-events: none;
  z-index: 9;
}

/* Drawing Overlay */
.drawing-overlay {
  position: absolute;
  inset: 0;
  z-index: 8;
  cursor: crosshair;
}

/* Canvas Toolbar */
.canvas-toolbar {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  padding: var(--spacing-sm);
  background: var(--color-surface-elevated);
  border-radius: var(--radius-md);
}

.tool-btn {
  width: 40px;
  height: 40px;
  border: none;
  background: transparent;
  color: var(--color-text-secondary);
  border-radius: var(--radius-sm);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-fast);
}

.tool-btn:hover {
  background: var(--color-surface);
  color: var(--color-text-primary);
}

.tool-btn.active {
  background: var(--color-accent);
  color: white;
}

.tool-divider {
  width: 1px;
  height: 24px;
  background: var(--color-divider);
  margin: 0 var(--spacing-xs);
}

/* Settings Panel */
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
  transition: all var(--transition-fast);
}

.setting-select:focus {
  outline: none;
  border-color: var(--color-accent);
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
  transition: all var(--transition-fast);
}

.setting-range::-webkit-slider-thumb:hover {
  transform: scale(1.2);
}

.setting-checkbox {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  font-size: var(--font-size-sm);
  cursor: pointer;
}

.setting-checkbox input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
}

/* Empty State */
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

/* Regions List */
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

.region-size {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
}

.region-position {
  font-size: var(--font-size-xs);
  color: var(--color-text-tertiary);
  margin-top: 2px;
}

.region-remove {
  width: 28px;
  height: 28px;
  border: none;
  background: transparent;
  color: var(--color-error);
  border-radius: var(--radius-sm);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all var(--transition-fast);
  flex-shrink: 0;
}

.region-remove:hover {
  background: rgba(255, 59, 48, 0.1);
}

/* Responsive */
@media (max-width: 1024px) {
  .editor-layout {
    grid-template-columns: 1fr;
    height: auto;
  }
  
  .canvas-area {
    min-height: 500px;
  }
}
</style>

