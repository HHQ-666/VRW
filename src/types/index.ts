// File types
export interface FileInfo {
  file: File
  name: string
  type: 'image' | 'video'
  size: number
  url: string
}

// Watermark region
export interface WatermarkRegion {
  id: string
  x: number
  y: number
  width: number
  height: number
  startTime?: number // For video only
  endTime?: number   // For video only
}

// Processing settings
export interface ProcessingSettings {
  mode: 'smart' | 'blur' | 'transparent' | 'mosaic'
  intensity: number
  feather: number
  autoDetect: boolean
  preserveQuality: boolean
}

// Processing status
export interface ProcessingStatus {
  isProcessing: boolean
  progress: number
  timeRemaining: number
  error?: string
}

// Processed file result
export interface ProcessedFile {
  filename: string
  url: string
  size: number
  processedAt: Date
}

