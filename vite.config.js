import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import interviewFeedbackHandler from './api/interview-feedback.js'

function localInterviewApi() {
  return {
    name: 'careercompass-local-interview-api',
    configureServer(server) {
      server.middlewares.use('/api/interview-feedback', (request, response) => {
        const send = (statusCode, body) => {
          response.statusCode = statusCode
          response.setHeader('Content-Type', 'application/json')
          response.setHeader('Cache-Control', 'no-store')
          response.end(JSON.stringify(body))
        }
        const apiResponse = {
          setHeader: response.setHeader.bind(response),
          status(statusCode) {
            response.statusCode = statusCode
            return this
          },
          json(body) {
            response.setHeader('Content-Type', 'application/json')
            response.end(JSON.stringify(body))
            return this
          },
        }
        const invoke = async (body) => {
          try {
            await interviewFeedbackHandler({ method: request.method, headers: request.headers, body }, apiResponse)
          } catch (error) {
            console.error('Local interview API failed:', error.message)
            if (!response.writableEnded) send(500, { error: 'The interview feedback service failed unexpectedly.' })
          }
        }

        if (request.method !== 'POST') {
          void invoke(undefined)
          return
        }

        let rawBody = ''
        request.setEncoding('utf8')
        request.on('data', (chunk) => {
          if (response.writableEnded) return
          rawBody += chunk
          if (rawBody.length > 12_000) {
            send(413, { error: 'The interview request is too large.' })
          }
        })
        request.on('end', () => {
          if (response.writableEnded) return
          let body
          try {
            body = JSON.parse(rawBody)
          } catch {
            send(400, { error: 'The request body must be valid JSON.' })
            return
          }
          void invoke(body)
        })
        request.on('error', () => {
          if (!response.writableEnded) send(400, { error: 'The interview request could not be read.' })
        })
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  if (!process.env.OPENAI_API_KEY && env.OPENAI_API_KEY) {
    process.env.OPENAI_API_KEY = env.OPENAI_API_KEY
  }

  return {
    plugins: [react(), localInterviewApi()],
  }
})
