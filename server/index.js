import express from 'express'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const app = express()
const port = Number(process.env.PORT) || 5555
const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dataDir = path.join(rootDir, 'data')

async function readJson(filePath) {
  return JSON.parse(await fs.readFile(filePath, 'utf8'))
}

function toCourseSummary(catalog) {
  return {
    id: catalog.id,
    title: catalog.title,
    stage: catalog.stage,
    subject: catalog.subject,
    volumes: catalog.volumes ?? [],
  }
}

async function readCatalogs() {
  const entries = await fs.readdir(dataDir, { withFileTypes: true })
  const catalogs = []

  for (const entry of entries) {
    if (!entry.isDirectory()) continue

    const catalogPath = path.join(dataDir, entry.name, 'catalog.json')
    try {
      catalogs.push(await readJson(catalogPath))
    } catch (error) {
      if (error?.code !== 'ENOENT') throw error
    }
  }

  return catalogs.sort((a, b) => String(a.id).localeCompare(String(b.id)))
}

async function readCourseCatalog(courseId) {
  const catalogPath = path.join(dataDir, courseId, 'catalog.json')
  return await readJson(catalogPath)
}

async function readCourseContent(courseId, contentId) {
  const catalog = await readCourseCatalog(courseId)
  const content = catalog.contents?.find((item) => item.id === contentId)

  if (!content) {
    const error = new Error('Course content not found')
    error.statusCode = 404
    throw error
  }

  if (!content.file) {
    const error = new Error('Course content file is not configured')
    error.statusCode = 404
    throw error
  }

  const courseDir = path.join(dataDir, courseId)
  const contentPath = path.resolve(courseDir, content.file)

  if (!contentPath.startsWith(`${courseDir}${path.sep}`)) {
    const error = new Error('Course content path is invalid')
    error.statusCode = 400
    throw error
  }

  return {
    meta: content,
    body: await readJson(contentPath),
  }
}

app.get('/api/health', (_request, response) => {
  response.json({
    ok: true,
    name: 'Teaching Lecture System API',
    stage: 'empty-shell',
  })
})

app.get('/api/courses', async (_request, response, next) => {
  try {
    const catalogs = await readCatalogs()
    response.json(catalogs.map(toCourseSummary))
  } catch (error) {
    next(error)
  }
})

app.get('/api/courses/:courseId/catalog', async (request, response, next) => {
  try {
    response.json(await readCourseCatalog(request.params.courseId))
  } catch (error) {
    if (error?.code === 'ENOENT') {
      response.status(404).json({ error: 'Course catalog not found' })
      return
    }
    next(error)
  }
})

app.get('/api/courses/:courseId/contents/:contentId', async (request, response, next) => {
  try {
    response.json(await readCourseContent(request.params.courseId, request.params.contentId))
  } catch (error) {
    if (error?.code === 'ENOENT') {
      response.status(404).json({ error: 'Course content file not found' })
      return
    }

    if (error?.statusCode) {
      response.status(error.statusCode).json({ error: error.message })
      return
    }

    next(error)
  }
})

app.use((error, _request, response, _next) => {
  console.error(error)
  response.status(500).json({ error: 'Internal server error' })
})

app.listen(port, () => {
  console.log(`Teaching Lecture System API listening on http://localhost:${port}`)
})
