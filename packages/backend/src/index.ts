import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

import authRoutes from './routes/auth.routes'
import userRoutes from './routes/user.routes'
import paperRoutes from './routes/paper.routes'
import formulaRoutes from './routes/formula.routes'
import scriptRoutes from './routes/script.routes'
import agentRoutes from './routes/agent.routes'
import reviewRoutes from './routes/review.routes'
import audioRoutes from './routes/audio.routes'
import studentRoutes from './routes/student.routes'
import answerRecordRoutes from './routes/answer-record.routes'
import auditRoutes from './routes/audit.routes'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 4000

app.use(cors())
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'accessible-audio-backend' })
})

app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/papers', paperRoutes)
app.use('/api/formulas', formulaRoutes)
app.use('/api/scripts', scriptRoutes)
app.use('/api/agent', agentRoutes)
app.use('/api/review', reviewRoutes)
app.use('/api/audio', audioRoutes)
app.use('/api/student', studentRoutes)
app.use('/api/records', answerRecordRoutes)
app.use('/api/audit', auditRoutes)

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})

export default app
