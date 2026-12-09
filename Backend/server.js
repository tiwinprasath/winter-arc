


require('dotenv').config()

const express = require('express')
const mongoose = require('mongoose')
const connectDB = require('./config/db')

const app = express()
const port = Number(process.env.PORT || 5000)
const allowedOrigins = new Set([
  process.env.FRONTEND_URL?.replace(/\/$/, ''),
  'http://localhost:5173',
].filter(Boolean))

app.use((request, response, next) => {
  const origin = request.get('Origin')
  const isAllowedOrigin = origin && allowedOrigins.has(origin)

  if (isAllowedOrigin) {
    response.set('Access-Control-Allow-Origin', origin)
    response.set('Vary', 'Origin')
    response.set('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS')
    response.set('Access-Control-Allow-Headers', 'Content-Type')
  }

  if (request.method === 'OPTIONS') {
    return response.sendStatus(isAllowedOrigin ? 204 : 403)
  }

  return next()
})

app.use(express.json({ limit: '10kb' }))

app.get('/api/health', (_request, response) => {
  const connected = mongoose.connection.readyState === 1
  return response.status(connected ? 200 : 503).json({
    status: connected ? 'ok' : 'unavailable',
    database: connected ? 'connected' : 'disconnected',
  })
})

app.use('/api/auth', require('./routes/authRoutes'))
app.use('/api/tasks', require('./controller/taskRoutes'))

app.use((_request, response) => {
  return response.status(404).json({ message: 'Route not found.' })
})

app.use((error, _request, response, next) => {
  if (response.headersSent) {
    return next(error)
  }

  const isMongooseValidationError = error.name === 'ValidationError'
  const status = isMongooseValidationError
    ? 400
    : Number.isInteger(error.status) && error.status >= 400 && error.status < 500
      ? error.status
      : 500

  if (status === 500) {
    console.error('Request failed:', error)
  }

  return response.status(status).json({
    message: status === 500
      ? 'An unexpected server error occurred.'
      : isMongooseValidationError
        ? 'Submitted data is invalid.'
        : error.message,
  })
})

async function startServer() {
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be a valid port number.')
  }

  await connectDB()
  return app.listen(port, () => {
    console.log(`API server listening on http://localhost:${port}`)
  })
}

if (require.main === module) {
  startServer().catch((error) => {
    console.error('Could not start the API server:', error.message)
    process.exitCode = 1
  })
}

module.exports = { app, startServer }
