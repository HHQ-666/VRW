import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { FileInfo, WatermarkRegion, ProcessingSettings, ProcessedFile } from '@/types'

export const useFileStore = defineStore('file', () => {
  // Current file
  const currentFile = ref<FileInfo | null>(null)
  
  // Watermark regions
  const watermarkRegions = ref<WatermarkRegion[]>([])
  
  // Processing settings
  const settings = ref<ProcessingSettings>({
    mode: 'smart',
    intensity: 75,
    feather: 5,
    autoDetect: true,
    preserveQuality: false
  })
  
  // Processed file
  const processedFile = ref<ProcessedFile | null>(null)
  
  // Recent files
  const recentFiles = ref<ProcessedFile[]>([])

  // Actions
  function setCurrentFile(file: FileInfo) {
    currentFile.value = file
    watermarkRegions.value = []
  }
  
  function addWatermarkRegion(region: WatermarkRegion) {
    watermarkRegions.value.push(region)
  }
  
  function removeWatermarkRegion(regionId: string) {
    watermarkRegions.value = watermarkRegions.value.filter(r => r.id !== regionId)
  }
  
  function updateWatermarkRegion(regionId: string, updates: Partial<WatermarkRegion>) {
    const index = watermarkRegions.value.findIndex(r => r.id === regionId)
    if (index !== -1) {
      watermarkRegions.value[index] = { ...watermarkRegions.value[index], ...updates }
    }
  }
  
  function clearWatermarkRegions() {
    watermarkRegions.value = []
  }
  
  function updateSettings(newSettings: Partial<ProcessingSettings>) {
    settings.value = { ...settings.value, ...newSettings }
  }
  
  function setProcessedFile(file: ProcessedFile) {
    processedFile.value = file
    recentFiles.value.unshift(file)
    // Keep only last 10 files
    if (recentFiles.value.length > 10) {
      recentFiles.value = recentFiles.value.slice(0, 10)
    }
  }
  
  function reset() {
    currentFile.value = null
    watermarkRegions.value = []
    processedFile.value = null
  }

  return {
    currentFile,
    watermarkRegions,
    settings,
    processedFile,
    recentFiles,
    setCurrentFile,
    addWatermarkRegion,
    removeWatermarkRegion,
    updateWatermarkRegion,
    clearWatermarkRegions,
    updateSettings,
    setProcessedFile,
    reset
  }
})

