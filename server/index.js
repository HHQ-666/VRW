import express from 'express'
import cors from 'cors'
import multer from 'multer'
import path from 'path'
import { fileURLToPath } from 'url'
import fs from 'fs'
import { execFile } from 'child_process'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const PORT = process.env.PORT || 3001

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads')
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true })
}

// Configure multer for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir)
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    const ext = path.extname(file.originalname)
    const name = path.basename(file.originalname, ext)
    cb(null, `${name}-${uniqueSuffix}${ext}`)
  }
})

const upload = multer({
  storage,
  limits: {
    fileSize: 100 * 1024 * 1024 // 100MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept images and videos
    const allowedMimes = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif',
      'video/mp4',
      'video/quicktime',
      'video/x-msvideo',
      'video/x-ms-wmv'
    ]
    
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error('不支持的文件格式'))
    }
  }
})

// Processing jobs storage (in-memory for demo, use database in production)
const processingJobs = new Map()

// Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' })
})

// Upload file
app.post('/api/upload', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: '没有上传文件' })
    }

    const fileUrl = `/uploads/${req.file.filename}`
    
    res.json({
      success: true,
      filename: req.file.filename,
      url: fileUrl,
      size: req.file.size,
      mimetype: req.file.mimetype
    })
  } catch (error) {
    console.error('Upload error:', error)
    res.status(500).json({ error: '文件上传失败' })
  }
})

// Process file (watermark removal)
app.post('/api/process', async (req, res) => {
  try {
    const { filename, regions, settings } = req.body

    if (!filename || !regions || !settings) {
      return res.status(400).json({ error: '缺少必要参数' })
    }

    // Create a job ID
    const jobId = Date.now().toString()

    // In a real application, you would:
    // 1. Add the job to a processing queue
    // 2. Use a worker to process the file with actual watermark removal algorithms
    // 3. Update the job status as processing progresses

    processingJobs.set(jobId, {
      status: 'processing',
      progress: 0,
      filename,
      regions,
      settings
    })

    const inputPath = path.join(uploadsDir, filename)
    const outputFilename = `processed-${Date.now()}-${filename}`
    const outputPath = path.join(uploadsDir, outputFilename)
    
    // Convert regions to string
    const regionsStr = JSON.stringify(regions)
    const pythonScript = path.join(__dirname, 'remove_watermark.py')

    // Execute Python script
    execFile('python3', [pythonScript, inputPath, outputPath, regionsStr], (error, stdout, stderr) => {
      const job = processingJobs.get(jobId)
      if (!job) return

      if (error) {
        console.error('Python execution error:', error)
        console.error('stderr:', stderr)
        job.status = 'failed'
        job.error = error.message
      } else {
        try {
          // stdout might contain other prints, let's look for the last line or parse it carefully
          const lines = stdout.trim().split('\\n')
          const resultStr = lines[lines.length - 1]
          const result = JSON.parse(resultStr)
          
          if (result.success) {
            job.status = 'completed'
            job.progress = 100
            job.result = {
              filename: outputFilename,
              url: `/uploads/${outputFilename}`
            }
          } else {
            job.status = 'failed'
            job.error = result.error || 'Unknown python error'
          }
        } catch (e) {
          console.error('Parse output error:', e, stdout)
          job.status = 'failed'
          job.error = 'Failed to parse python output'
        }
      }
      processingJobs.set(jobId, job)
    })

    res.json({
      success: true,
      jobId,
      message: '处理任务已创建'
    })
  } catch (error) {
    console.error('Process error:', error)
    res.status(500).json({ error: '处理失败' })
  }
})

// Get processing status
app.get('/api/status/:jobId', (req, res) => {
  try {
    const { jobId } = req.params
    const job = processingJobs.get(jobId)

    if (!job) {
      return res.status(404).json({ error: '任务不存在' })
    }

    res.json({
      success: true,
      status: job.status,
      progress: job.progress,
      result: job.result
    })
  } catch (error) {
    console.error('Status error:', error)
    res.status(500).json({ error: '获取状态失败' })
  }
})

// Download processed file
app.get('/api/download/:filename', (req, res) => {
  try {
    const { filename } = req.params
    const filePath = path.join(uploadsDir, filename)

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: '文件不存在' })
    }

    res.download(filePath)
  } catch (error) {
    console.error('Download error:', error)
    res.status(500).json({ error: '下载失败' })
  }
})

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Server error:', error)
  res.status(500).json({
    error: error.message || '服务器错误'
  })
})

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`)
  console.log(`📁 Uploads directory: ${uploadsDir}`)
})

