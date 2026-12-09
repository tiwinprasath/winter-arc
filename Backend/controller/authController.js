const { promisify } = require('node:util')
const { randomBytes, scrypt: scryptCallback } = require('node:crypto')
const User = require('../models/User')

const scrypt = promisify(scryptCallback)
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function createHttpError(status, message) {
  const error = new Error(message)
  error.status = status
  return error
}

function parseRegistration(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw createHttpError(400, 'Request body must be an object.')
  }

  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const password = body.password

  if (name.length < 3 || name.length > 100) {
    throw createHttpError(400, 'Name must be between 3 and 100 characters.')
  }
  if (email.length > 254 || !emailPattern.test(email)) {
    throw createHttpError(400, 'Enter a valid email address.')
  }
  if (typeof password !== 'string' || password.length < 8 || password.length > 1024) {
    throw createHttpError(400, 'Password must be between 8 and 1024 characters.')
  }

  return { name, email, password }
}

async function registerUser(request, response) {
  const { name, email, password } = parseRegistration(request.body)
  const salt = randomBytes(16).toString('hex')
  const passwordHash = (await scrypt(password, salt, 64)).toString('hex')

  try {
    const user = await User.create({
      name,
      email,
      passwordHash: `${salt}:${passwordHash}`,
    })

    return response.status(201).json({
      message: 'Registration successful.',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
    })
  } catch (error) {
    if (error.code === 11000) {
      return response.status(409).json({ message: 'An account with this email already exists.' })
    }

    throw error
  }
}

module.exports = { parseRegistration, registerUser }
