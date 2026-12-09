import { useEffect, useState } from 'react'
import {
  createTask,
  deleteTask as removeTask,
  listTasks,
  updateTask as saveTask,
} from '../services/api'

const emptyTask = {
  title: '',
  description: '',
  dueDate: '',
  priority: 'medium',
}

const Tasks = () => {
  const [tasks, setTasks] = useState([])
  const [formData, setFormData] = useState(emptyTask)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    listTasks({ signal: controller.signal })
      .then(setTasks)
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message || 'Tasks could not be loaded.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      })

    return () => controller.abort()
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((currentData) => ({ ...currentData, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')

    const taskData = {
      title: formData.title,
      description: formData.description,
      priority: formData.priority,
    }

    if (formData.dueDate) {
      taskData.dueDate = new Date(`${formData.dueDate}T00:00:00`).toISOString()
    }

    try {
      const task = await createTask(taskData)
      setTasks((currentTasks) => [task, ...currentTasks])
      setFormData(emptyTask)
    } catch (requestError) {
      setError(requestError.message || 'The task could not be created.')
    } finally {
      setSaving(false)
    }
  }

  const updateTask = async (task, changes) => {
    setError('')
    try {
      const updatedTask = await saveTask(task._id, changes)
      setTasks((currentTasks) =>
        currentTasks.map((currentTask) =>
          currentTask._id === updatedTask._id ? updatedTask : currentTask,
        ),
      )
    } catch (requestError) {
      setError(requestError.message || 'The task could not be updated.')
    }
  }

  const deleteTask = async (task) => {
    setError('')
    try {
      await removeTask(task._id)
      setTasks((currentTasks) => currentTasks.filter(({ _id }) => _id !== task._id))
    } catch (requestError) {
      setError(requestError.message || 'The task could not be deleted.')
    }
  }

  return (
    <main className="simple-page tasks-page">
      <header className="products-header">
        <p className="products-eyebrow">Stay on track</p>
        <h1>Tasks</h1>
        <p>Create, update, and complete tasks saved by the API.</p>
      </header>

      <form className="task-form" onSubmit={handleSubmit}>
        <label>
          Task title
          <input
            name="title"
            value={formData.title}
            onChange={handleChange}
            maxLength={200}
            required
          />
        </label>
        <label>
          Description
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            maxLength={1000}
            rows={3}
          />
        </label>
        <div className="task-form-row">
          <label>
            Due date
            <input name="dueDate" type="date" value={formData.dueDate} onChange={handleChange} />
          </label>
          <label>
            Priority
            <select name="priority" value={formData.priority} onChange={handleChange}>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>
        </div>
        <button type="submit" disabled={saving}>
          {saving ? 'Saving…' : 'Add task'}
        </button>
      </form>

      {error && <p className="products-message products-error" role="alert">{error}</p>}
      {loading && <p className="products-message" role="status">Loading tasks…</p>}
      {!loading && !error && tasks.length === 0 && (
        <p className="products-message">No tasks yet. Add one above to get started.</p>
      )}

      <ul className="task-list" aria-label="Task list">
        {tasks.map((task) => (
          <li className={`task-card${task.completed ? ' task-completed' : ''}`} key={task._id}>
            <div className="task-card-content">
              <div className="task-card-heading">
                <h2>{task.title}</h2>
                <span className={`task-priority priority-${task.priority}`}>{task.priority}</span>
              </div>
              {task.description && <p>{task.description}</p>}
              {task.dueDate && (
                <p className="task-due-date">
                  Due {new Intl.DateTimeFormat().format(new Date(task.dueDate))}
                </p>
              )}
            </div>
            <div className="task-actions">
              <button
                type="button"
                onClick={() => updateTask(task, { completed: !task.completed })}
              >
                {task.completed ? 'Reopen' : 'Complete'}
              </button>
              <button className="task-delete" type="button" onClick={() => deleteTask(task)}>
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </main>
  )
}

export default Tasks
