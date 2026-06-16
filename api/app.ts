import express, { type Request, type Response, type NextFunction } from 'express'
import cors from 'cors'
import path from 'path'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import authRoutes from './routes/auth.js'
import projectsRoutes from './routes/projects.js'
import plansRoutes from './routes/plans.js'
import studentRoutes from './routes/student.js'
import statisticsRoutes from './routes/statistics.js'
import recommendationsRoutes from './routes/recommendations.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config()

const app: express.Application = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

const isProduction = process.env.NODE_ENV === 'production'

if (isProduction) {
  const distPath = path.join(__dirname, '..', 'dist')
  app.use(express.static(distPath))
}

app.use('/api/auth', authRoutes)
app.use('/api/projects', projectsRoutes)
app.use('/api/plans', plansRoutes)
app.use('/api/student', studentRoutes)
app.use('/api/statistics', statisticsRoutes)
app.use('/api/recommendations', recommendationsRoutes)

app.use('/api/health', (req: Request, res: Response, next: NextFunction): void => {
  res.status(200).json({
    success: true,
    message: 'ok',
  })
})

app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Server error:', error)
  res.status(500).json({
    success: false,
    error: '服务器内部错误',
  })
})

app.use((req: Request, res: Response) => {
  if (isProduction && !req.path.startsWith('/api')) {
    res.sendFile(path.join(__dirname, '..', 'dist', 'index.html'))
    return
  }
  res.status(404).json({
    success: false,
    error: 'API 不存在',
  })
})

export default app
