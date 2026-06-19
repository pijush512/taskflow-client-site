'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { tasksAPI } from '@/lib/api'
import styles from './form.module.css'

export default function NewTaskPage() {
  const router = useRouter()

  const [form, setForm]     = useState({
    title:       '',
    description: '',
    status:      'todo',
    priority:    'medium',
    due_date:    '',
  })
  const [errors,  setErrors]  = useState({})
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
    // Clear error for that field as user types
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }))
  }

  function validate() {
    const errs = {}
    if (!form.title.trim())          errs.title = 'Title is required'
    if (form.title.length > 255)     errs.title = 'Title must be under 255 characters'
    return errs
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    setLoading(true)
    try {
      // Build payload — only send due_date if it's filled in
      const payload = {
        title:       form.title,
        description: form.description,
        status:      form.status,
        priority:    form.priority,
      }
      if (form.due_date) {
        payload.due_date = new Date(form.due_date).toISOString()
      }

      const res = await tasksAPI.create(payload)
      toast.success('Task created!')
      router.push(`/dashboard/tasks/${res.data.id}`)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create task')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <Link href="/dashboard/tasks" className="btn btn-ghost btn-sm">
          ← Back to tasks
        </Link>
        <h1 className={styles.title}>New Task</h1>
      </div>

      <div className={`card ${styles.formCard}`}>
        <form onSubmit={handleSubmit} className={styles.form} noValidate>

          <div className="form-group">
            <label className="form-label" htmlFor="title">Task title *</label>
            <input
              id="title"
              name="title"
              type="text"
              className={`form-input ${errors.title ? 'error' : ''}`}
              placeholder="What needs to be done?"
              value={form.title}
              onChange={handleChange}
              autoFocus
            />
            {errors.title && <span className="form-error">{errors.title}</span>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              className="form-textarea"
              placeholder="Add more details about this task..."
              value={form.description}
              onChange={handleChange}
            />
          </div>

          <div className={styles.row}>
            <div className="form-group">
              <label className="form-label" htmlFor="status">Status</label>
              <select
                id="status"
                name="status"
                className="form-select"
                value={form.status}
                onChange={handleChange}
              >
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="priority">Priority</label>
              <select
                id="priority"
                name="priority"
                className="form-select"
                value={form.priority}
                onChange={handleChange}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="due_date">Due date</label>
              <input
                id="due_date"
                name="due_date"
                type="date"
                className="form-input"
                value={form.due_date}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className={styles.actions}>
            <Link href="/dashboard/tasks" className="btn btn-secondary">
              Cancel
            </Link>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? (
                <><div className="spinner" style={{ width: 16, height: 16 }} /> Creating...</>
              ) : 'Create Task'}
            </button>
          </div>

        </form>
      </div>
    </div>
  )
}
