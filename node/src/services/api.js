const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

async function request(path, { method = 'GET', body, signal } = {}) {
  let response

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      signal,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error
    }

    throw new Error(
      'Could not connect to the API service. Check that the backend is running.',
      { cause: error },
    )
  }

  if (response.status === 204) {
    return null
  }

  const responseText = await response.text()
  let data = null

  if (responseText) {
    try {
      data = JSON.parse(responseText)
    } catch {
      if (response.status >= 500) {
        throw new Error(`API service is unavailable (${response.status}).`)
      }
      throw new Error(`API returned an invalid response (${response.status}).`)
    }
  }

  if (!response.ok) {
    if (response.status >= 500) {
      throw new Error(data?.message || `API service is unavailable (${response.status}).`)
    }
    throw new Error(data?.message || `The API request failed (${response.status}).`)
  }

  return data
}

export async function registerUser(userData) {
  return request('/auth/register', { method: 'POST', body: userData })
}

export async function listTasks({ signal } = {}) {
  const data = await request('/tasks', { signal })
  return data.tasks
}

export async function createTask(taskData) {
  const data = await request('/tasks', { method: 'POST', body: taskData })
  return data.task
}

export async function updateTask(taskId, changes) {
  const data = await request(`/tasks/${encodeURIComponent(taskId)}`, {
    method: 'PATCH',
    body: changes,
  })
  return data.task
}

export function deleteTask(taskId) {
  return request(`/tasks/${encodeURIComponent(taskId)}`, { method: 'DELETE' })
}
