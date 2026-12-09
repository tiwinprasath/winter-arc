const assert = require('node:assert/strict')
const { after, before, describe, it } = require('node:test')
const mongoose = require('mongoose')
const { app } = require('../server')
const { parseRegistration } = require('../controller/authController')
const { parseTaskData } = require('../controller/taskController')

let server
let baseUrl

before(async () => {
  server = app.listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  baseUrl = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()))
  })
  await mongoose.disconnect()
})

describe('registration input', () => {
  it('trims and normalizes valid account fields', () => {
    assert.deepEqual(
      parseRegistration({ name: '  Avery  ', email: '  Avery@Example.com ', password: 'secure-password' }),
      { name: 'Avery', email: 'avery@example.com', password: 'secure-password' },
    )
  })

  it('rejects invalid names, emails, and passwords', () => {
    assert.throws(() => parseRegistration({ name: 'Al', email: 'avery@example.com', password: '12345678' }), {
      status: 400,
    })
    assert.throws(() => parseRegistration({ name: 'Avery', email: 'invalid', password: '12345678' }), {
      status: 400,
    })
    assert.throws(() => parseRegistration({ name: 'Avery', email: 'avery@example.com', password: 'short' }), {
      status: 400,
    })
  })
})

describe('task input', () => {
  it('normalizes task fields and converts due dates', () => {
    const task = parseTaskData({
      title: '  Plan week  ',
      description: '  Prepare priorities  ',
      priority: 'high',
      dueDate: '2026-12-10',
    })

    assert.equal(task.title, 'Plan week')
    assert.equal(task.description, 'Prepare priorities')
    assert.equal(task.priority, 'high')
    assert.ok(task.dueDate instanceof Date)
  })

  it('rejects malformed, unsupported, or empty updates', () => {
    assert.throws(() => parseTaskData({ title: ' ' }), { status: 400 })
    assert.throws(() => parseTaskData({ title: 'Task', dueDate: {} }), { status: 400 })
    assert.throws(() => parseTaskData({ title: 'Task', isAdmin: true }), { status: 400 })
    assert.throws(() => parseTaskData({}, true), { status: 400 })
  })
})

describe('HTTP API', () => {
  it('allows the local frontend origin to make preflight requests', async () => {
    const response = await fetch(`${baseUrl}/api/tasks`, {
      method: 'OPTIONS',
      headers: { Origin: 'http://localhost:5173' },
    })

    assert.equal(response.status, 204)
    assert.equal(response.headers.get('access-control-allow-origin'), 'http://localhost:5173')
    assert.equal(response.headers.get('access-control-allow-methods'), 'GET,POST,PATCH,DELETE,OPTIONS')
  })

  it('validates registration requests before attempting persistence', async () => {
    const response = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Al', email: 'invalid', password: 'short' }),
    })
    const body = await response.json()

    assert.equal(response.status, 400)
    assert.equal(body.message, 'Name must be between 3 and 100 characters.')
  })

  it('validates task requests before attempting persistence', async () => {
    const response = await fetch(`${baseUrl}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: '  ' }),
    })
    const body = await response.json()

    assert.equal(response.status, 400)
    assert.equal(body.message, 'Title must be between 1 and 200 characters.')
  })

  it('reports database readiness and returns a service-unavailable status when disconnected', async () => {
    const response = await fetch(`${baseUrl}/api/health`)
    const body = await response.json()

    assert.equal(response.status, 503)
    assert.deepEqual(body, { status: 'unavailable', database: 'disconnected' })
  })

  it('returns a JSON 404 for unknown routes', async () => {
    const response = await fetch(`${baseUrl}/api/not-found`)
    const body = await response.json()

    assert.equal(response.status, 404)
    assert.deepEqual(body, { message: 'Route not found.' })
  })
})
