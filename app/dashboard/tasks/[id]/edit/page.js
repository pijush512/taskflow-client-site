'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { tasksAPI } from '@/lib/api'
import styles from '../../new/form.module.css'

export default function EditTaskPage() {
  const { id } = useParams()
  const router = useRouter()

  const [form, setForm]     = useState(null)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving,  setSaving]  = useState(false)

  // Load existing task data into the form
  useEffect(() => {
    async function load() {
      try {
        const res = await tasksAPI.get(id)
        const t   = res.data
        setForm({
          title:       t.title,
          description: t.description || '',
          status:      t.status,
          priority:    t.priority,
          // Convert ISO date → "YYYY-MM-DD" for the date input
          due_date:    t.due_date ? t.due_date.split('T')[0] : '',
        })
      } catch {
        toast.error('Task not found')
        router.push('/dashboard/tasks')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id, router])

  function handleChange(e) {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }))
  }

  function validate() {
    const errs = {}
    if (!form.title.trim())      errs.title = 'Title is required'
    if (form.title.length > 255) errs.title = 'Title must be under 255 characters'
    return errs
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    setSaving(true)
    try {
      const payload = {
        title:       form.title,
        description: form.description,
        status:      form.status,
        priority:    form.priority,
        due_date:    form.due_date ? new Date(form.due_date).toISOString() : '',
      }
      await tasksAPI.update(id, payload)
      toast.success('Task updated!')
      router.push(`/dashboard/tasks/${id}`)
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update task')
    } finally {
      setSaving(false)
    }
  }

  if (loading || !form) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '80px' }}>
        <div className="spinner" />
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <Link href={`/dashboard/tasks/${id}`} className="btn btn-ghost btn-sm">
          ← Back to task
        </Link>
        <h1 className={styles.title}>Edit Task</h1>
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
              value={form.description}
              onChange={handleChange}
            />
          </div>

          <div className={styles.row}>
            <div className="form-group">
              <label className="form-label" htmlFor="status">Status</label>
              <select id="status" name="status" className="form-select" value={form.status} onChange={handleChange}>
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="priority">Priority</label>
              <select id="priority" name="priority" className="form-select" value={form.priority} onChange={handleChange}>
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
            <Link href={`/dashboard/tasks/${id}`} className="btn btn-secondary">Cancel</Link>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? (
                <><div className="spinner" style={{ width: 16, height: 16 }} /> Saving...</>
              ) : 'Save Changes'}
            </button>
          </div>

        </form>
      </div>
    </div>
  )
}
