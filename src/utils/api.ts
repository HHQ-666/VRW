import axios from 'axios'
import type { WatermarkRegion, ProcessingSettings } from '@/types'

const API_BASE = '/api'

const api = axios.create({
  baseURL: API_BASE,
  timeout: 300000, // 5 minutes for video processing
})

// Upload file
export async function uploadFile(file: File): Promise<{ filename: string; url: string }> {
  const formData = new FormData()
  formData.append('file', file)
  
  const response = await api.post('/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
  
  return response.data
}

// Process file with watermark removal
export async function processFile(
  filename: string,
  regions: WatermarkRegion[],
  settings: ProcessingSettings
): Promise<{ filename: string; url: string }> {
  const response = await api.post('/process', {
    filename,
    regions,
    settings
  })
  
  return response.data
}

// Get processing status
export async function getProcessingStatus(jobId: string): Promise<{
  status: 'pending' | 'processing' | 'completed' | 'failed'
  progress: number
  result?: { filename: string; url: string }
  error?: string
}> {
  const response = await api.get(`/status/${jobId}`)
  return response.data
}

// Download processed file
export function getDownloadUrl(filename: string): string {
  return `${API_BASE}/download/${filename}`
}

