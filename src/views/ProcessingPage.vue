<template>
  <div class="processing-page">
    <div class="container">
      <div class="processing-content animate-fade-in">
        <!-- Success State -->
        <div v-if="status === 'completed'" class="state-container animate-scale-in">
          <div class="success-icon mb-lg">
            <svg width="80" height="80" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
              <path d="M9 12l2 2 4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <h1 class="state-title mb-md">处理完成</h1>
          <p class="state-description text-secondary mb-2xl">
            您的文件已成功去除水印
          </p>
          <button class="btn btn-primary btn-lg" @click="handleViewResult">
            查看结果
          </button>
        </div>

        <!-- Error State -->
        <div v-else-if="status === 'failed'" class="state-container animate-scale-in">
          <div class="error-icon mb-lg">
            <svg width="80" height="80" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/>
              <path d="M12 8v4m0 4h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </div>
          <h1 class="state-title mb-md">处理失败</h1>
          <p class="state-description text-secondary mb-2xl">
            {{ errorMessage || '处理过程中出现错误，请重试' }}
          </p>
          <div class="button-group">
            <button class="btn btn-secondary" @click="handleRetry">重试</button>
            <button class="btn btn-ghost" @click="handleBack">返回</button>
          </div>
        </div>

        <!-- Processing State -->
        <div v-else class="state-container">
          <div class="processing-animation mb-2xl">
            <div class="progress-ring">
              <svg width="160" height="160" viewBox="0 0 160 160">
                <circle 
                  cx="80" 
                  cy="80" 
                  r="70"
                  fill="none"
                  stroke="var(--color-surface)"
                  stroke-width="8"
                />
                <circle 
                  cx="80" 
                  cy="80" 
                  r="70"
                  fill="none"
                  stroke="var(--color-accent)"
                  stroke-width="8"
                  stroke-linecap="round"
                  :stroke-dasharray="circumference"
                  :stroke-dashoffset="progressOffset"
                  class="progress-circle"
                />
              </svg>
              <div class="progress-text">
                <span class="progress-value">{{ Math.round(progress) }}%</span>
              </div>
            </div>
          </div>

          <h1 class="state-title mb-md">正在处理中...</h1>
          <p class="state-description text-secondary mb-lg">
            {{ currentFile?.name }}
          </p>

          <div class="progress-info mb-2xl">
            <div class="info-item">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M10 18a8 8 0 100-16 8 8 0 000 16zm0-8V6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
              <span>预计剩余时间: {{ formatTime(estimatedTime) }}</span>
            </div>
            <div class="info-item">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <span>正在应用去水印算法...</span>
            </div>
          </div>

          <button class="btn btn-ghost" @click="handleCancel">
            取消处理
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useFileStore } from '@/stores/fileStore'
import { uploadFile, processFile, getProcessingStatus } from '@/utils/api'

const router = useRouter()
const fileStore = useFileStore()

const currentFile = computed(() => fileStore.currentFile)

const status = ref<'processing' | 'completed' | 'failed'>('processing')
const progress = ref(0)
const estimatedTime = ref(0)
const errorMessage = ref('')

// Progress circle calculations
const circumference = 2 * Math.PI * 70
const progressOffset = computed(() => {
  return circumference - (progress.value / 100) * circumference
})

let progressInterval: number | null = null
let estimatedTimeInterval: number | null = null

onMounted(async () => {
  try {
    status.value = 'processing'
    progress.value = 0
    estimatedTime.value = 5 // approximate initial time
    
    // update estimated time
    estimatedTimeInterval = window.setInterval(() => {
      estimatedTime.value = Math.max(0, estimatedTime.value - 1)
    }, 1000)

    // Upload the actual file first!
    if (!currentFile.value?.file) {
      throw new Error('未找到原始文件，无法上传。')
    }
    const uploadRes = await uploadFile(currentFile.value.file)
    const uploadedFilename = uploadRes.filename

    // Call real API with the uploaded filename instead of the original name
    const response = await processFile(
      uploadedFilename,
      fileStore.watermarkRegions,
      fileStore.settings
    )
    
    // Note: The API currently returns the jobId inside response (e.g. response.jobId if processFile returns response.data directly)
    // According to api.ts, `processFile` returns `response.data`.
    const jobId = (response as any).jobId
    
    if (!jobId) throw new Error('未能获取到任务 ID')

    // Poll for status
    progressInterval = window.setInterval(async () => {
      try {
        const statusRes = await getProcessingStatus(jobId)
        progress.value = statusRes.progress || 0
        
        if (statusRes.status === 'completed' && statusRes.result) {
          status.value = 'completed'
          clearInterval(progressInterval!)
          clearInterval(estimatedTimeInterval!)
          
          fileStore.setProcessedFile({
            filename: statusRes.result.filename,
            url: statusRes.result.url,
            size: currentFile.value?.size || 0,
            processedAt: new Date()
          })
        } else if (statusRes.status === 'failed') {
          status.value = 'failed'
          errorMessage.value = statusRes.error || '处理失败'
          clearInterval(progressInterval!)
          clearInterval(estimatedTimeInterval!)
        }
      } catch (e: any) {
        console.error('Status poll error', e)
        // Optionally handle poll fail
      }
    }, 1000)
    
  } catch (error: any) {
    status.value = 'failed'
    errorMessage.value = error.message || '发起处理任务失败'
    clearInterval(estimatedTimeInterval!)
  }
})

onUnmounted(() => {
  if (progressInterval) clearInterval(progressInterval)
  if (estimatedTimeInterval) clearInterval(estimatedTimeInterval)
})

function startSimulation() {
  // Deprecated fake simulation
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

function handleViewResult() {
  router.push('/download')
}

function handleRetry() {
  status.value = 'processing'
  progress.value = 0
  errorMessage.value = ''
  // Simple reload for now
  window.location.reload()
}

function handleBack() {
  router.push('/select')
}

function handleCancel() {
  if (confirm('确定要取消处理吗？')) {
    router.push('/select')
  }
}
</script>

<style scoped>
.processing-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--color-background) 0%, var(--color-surface) 100%);
  padding: var(--spacing-2xl);
}

.processing-content {
  max-width: 600px;
  width: 100%;
}

.state-container {
  text-align: center;
  padding: var(--spacing-4xl) var(--spacing-2xl);
  background: var(--color-surface-elevated);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-xl);
}

/* Icons */
.success-icon {
  color: var(--color-success);
  display: inline-flex;
  animation: scaleIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.error-icon {
  color: var(--color-error);
  display: inline-flex;
  animation: shake 0.5s ease-in-out;
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-10px); }
  75% { transform: translateX(10px); }
}

/* Processing Animation */
.processing-animation {
  display: flex;
  justify-content: center;
}

.progress-ring {
  position: relative;
  width: 160px;
  height: 160px;
}

.progress-ring svg {
  transform: rotate(-90deg);
}

.progress-circle {
  transition: stroke-dashoffset 0.3s ease;
}

.progress-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.progress-value {
  font-size: var(--font-size-4xl);
  font-weight: var(--font-weight-bold);
  color: var(--color-accent);
}

/* Text */
.state-title {
  font-size: var(--font-size-3xl);
  font-weight: var(--font-weight-bold);
}

.state-description {
  font-size: var(--font-size-lg);
  line-height: var(--line-height-relaxed);
}

/* Progress Info */
.progress-info {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
  padding: var(--spacing-xl);
  background: var(--color-surface);
  border-radius: var(--radius-md);
  margin: 0 auto;
  max-width: 400px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
}

.info-item svg {
  flex-shrink: 0;
  color: var(--color-accent);
}

/* Button Group */
.button-group {
  display: flex;
  gap: var(--spacing-md);
  justify-content: center;
}

/* Animations */
@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

/* Responsive */
@media (max-width: 768px) {
  .processing-page {
    padding: var(--spacing-lg);
  }
  
  .state-container {
    padding: var(--spacing-2xl) var(--spacing-lg);
  }
  
  .state-title {
    font-size: var(--font-size-2xl);
  }
  
  .button-group {
    flex-direction: column;
  }
  
  .button-group .btn {
    width: 100%;
  }
}
</style>

