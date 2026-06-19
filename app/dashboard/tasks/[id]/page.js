'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { tasksAPI } from '@/lib/api'
import { format } from 'date-fns'
import styles from './detail.module.css'

export default function TaskDetailPage() {
  const { id }   = useParams()
  const router   = useRouter()

  const [task,     setTask]     = useState(null)
  const [activity, setActivity] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    async function load() {
      try {
        const [taskRes, actRes] = await Promise.all([
          tasksAPI.get(id),
          tasksAPI.getActivity(id),
        ])
        setTask(taskRes.data)
        setActivity(actRes.data || [])
      } catch {
        toast.error('Task not found')
        router.push('/dashboard/tasks')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id, router])

  async function toggleDone() {
    const newStatus = task.status === 'done' ? 'todo' : 'done'
    // Optimistic update
    setTask(prev => ({ ...prev, status: newStatus }))
    try {
      const res = await tasksAPI.update(id, { status: newStatus })
      setTask(res.data)
      toast.success(newStatus === 'done' ? 'Marked as done ✓' : 'Reopened')
    } catch {
      setTask(prev => ({ ...prev, status: task.status }))
      toast.error('Update failed')
    }
  }

  async function handleDelete() {
    if (!confirm('Delete this task? This cannot be undone.')) return
    setDeleting(true)
    try {
      await tasksAPI.delete(id)
      toast.success('Task deleted')
      router.push('/dashboard/tasks')
    } catch {
      toast.error('Failed to delete task')
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '80px' }}>
        <div className="spinner" />
      </div>
    )
  }

  if (!task) return null

  return (
    <div className={styles.page}>
      {/* Back link */}
      <Link href="/dashboard/tasks" className="btn btn-ghost btn-sm" style={{ marginBottom: 20 }}>
        ← Back to tasks
      </Link>

      {/* Main task card */}
      <div className={`card ${styles.taskCard}`}>
        <div className={styles.taskHeader}>
          <div className={styles.taskTitleRow}>
            {/* Checkbox */}
            <button
              className={`${styles.checkbox} ${task.status === 'done' ? styles.checkboxDone : ''}`}
              onClick={toggleDone}
              title={task.status === 'done' ? 'Reopen task' : 'Mark as done'}
            >
              {task.status === 'done' && '✓'}
            </button>
            <h1 className={`${styles.taskTitle} ${task.status === 'done' ? styles.taskTitleDone : ''}`}>
              {task.title}
            </h1>
          </div>

          {/* Action buttons */}
          <div className={styles.taskActions}>
            <Link href={`/dashboard/tasks/${id}/edit`} className="btn btn-secondary btn-sm">
              ✎ Edit
            </Link>
            <button
              className="btn btn-danger btn-sm"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? '…' : '✕ Delete'}
            </button>
          </div>
        </div>

        {/* Badges */}
        <div className={styles.badges}>
          <span className={`badge badge-${task.status === 'in_progress' ? 'progress' : task.status}`}>
            {formatStatus(task.status)}
          </span>
          <span className={`badge badge-${task.priority}`}>{task.priority} priority</span>
        </div>

        {/* Description */}
        {task.description && (
          <p className={styles.description}>{task.description}</p>
        )}

        {/* Meta info */}
        <div className={styles.metaGrid}>
          <div className={styles.metaItem}>
            <span className={styles.metaLabel}>Due date</span>
            <span className={styles.metaValue}>
              {task.due_date ? format(new Date(task.due_date), 'MMMM d, yyyy') : '—'}
            </span>
          </div>
          <div className={styles.metaItem}>
            <span className={styles.metaLabel}>Created</span>
            <span className={styles.metaValue}>{format(new Date(task.created_at), 'MMM d, yyyy')}</span>
          </div>
          <div className={styles.metaItem}>
            <span className={styles.metaLabel}>Last updated</span>
            <span className={styles.metaValue}>{format(new Date(task.updated_at), 'MMM d, yyyy')}</span>
          </div>
        </div>
      </div>

      {/* Activity log */}
      <div className={styles.activitySection}>
        <h2 className={styles.activityTitle}>Activity Log</h2>
        {activity.length === 0 ? (
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>No activity yet.</p>
        ) : (
          <div className={`card ${styles.activityList}`}>
            {activity.map((log, i) => (
              <div key={log.id} className={`${styles.activityItem} ${i < activity.length - 1 ? styles.activityBorder : ''}`}>
                <div className={styles.activityDot} />
                <div>
                  <p className={styles.activityDetail}>{log.detail}</p>
                  <p className={styles.activityTime}>
                    {format(new Date(log.created_at), 'MMM d, yyyy · h:mm a')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function formatStatus(s) {
  if (s === 'in_progress') return 'In Progress'
  if (s === 'todo')        return 'To Do'
  if (s === 'done')        return 'Done'
  return s
}
