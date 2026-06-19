'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { tasksAPI } from '@/lib/api'
import { format } from 'date-fns'
import styles from './tasks.module.css'

// How many tasks to show per page
const PAGE_SIZE = 10

export default function TasksPage() {
  const router = useRouter()

  // Task data
  const [tasks,      setTasks]      = useState([])
  const [total,      setTotal]      = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [loading,    setLoading]    = useState(true)

  // Filter / search / sort state
  const [search,  setSearch]  = useState('')
  const [status,  setStatus]  = useState('')
  const [sortBy,  setSortBy]  = useState('created_at')
  const [order,   setOrder]   = useState('desc')
  const [page,    setPage]    = useState(1)

  // Deletion in progress
  const [deleting, setDeleting] = useState(null)

  // Fetch tasks whenever filters change
  const fetchTasks = useCallback(async () => {
    setLoading(true)
    try {
      const res = await tasksAPI.list({
        search,
        status,
        sort_by: sortBy,
        order,
        page,
        limit: PAGE_SIZE,
      })
      setTasks(res.data.tasks || [])
      setTotal(res.data.total)
      setTotalPages(res.data.total_pages)
    } catch {
      toast.error('Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }, [search, status, sortBy, order, page])

  useEffect(() => {
    fetchTasks()
  }, [fetchTasks])

  // Reset to page 1 when filters change
  function handleFilterChange(fn) {
    fn()
    setPage(1)
  }

  // Mark a task as done (optimistic update)
  async function markDone(task) {
    const newStatus = task.status === 'done' ? 'todo' : 'done'

    // Optimistic: update UI immediately
    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: newStatus } : t))

    try {
      await tasksAPI.update(task.id, { status: newStatus })
      toast.success(newStatus === 'done' ? 'Task marked as done ✓' : 'Task reopened')
    } catch {
      // Rollback on failure
      setTasks(prev => prev.map(t => t.id === task.id ? { ...t, status: task.status } : t))
      toast.error('Failed to update task')
    }
  }

  async function handleDelete(task) {
    if (!confirm(`Delete "${task.title}"? This cannot be undone.`)) return

    setDeleting(task.id)
    // Optimistic: remove from list immediately
    setTasks(prev => prev.filter(t => t.id !== task.id))

    try {
      await tasksAPI.delete(task.id)
      toast.success('Task deleted')
      setTotal(t => t - 1)
    } catch {
      // Rollback
      setTasks(prev => [...prev, task])
      toast.error('Failed to delete task')
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div>
      {/* Header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>All Tasks</h1>
          <p className={styles.pageSubtitle}>{total} task{total !== 1 ? 's' : ''} total</p>
        </div>
        <Link href="/dashboard/tasks/new" className="btn btn-primary">
          + New Task
        </Link>
      </div>

      {/* Search + Filters */}
      <div className={`card ${styles.filters}`}>
        {/* Search */}
        <input
          type="search"
          className={`form-input ${styles.searchInput}`}
          placeholder="Search tasks..."
          value={search}
          onChange={(e) => handleFilterChange(() => setSearch(e.target.value))}
        />

        {/* Status filter */}
        <select
          className={`form-select ${styles.filterSelect}`}
          value={status}
          onChange={(e) => handleFilterChange(() => setStatus(e.target.value))}
        >
          <option value="">All statuses</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>

        {/* Sort by */}
        <select
          className={`form-select ${styles.filterSelect}`}
          value={sortBy}
          onChange={(e) => handleFilterChange(() => setSortBy(e.target.value))}
        >
          <option value="created_at">Date created</option>
          <option value="due_date">Due date</option>
          <option value="priority">Priority</option>
          <option value="updated_at">Last updated</option>
        </select>

        {/* Order toggle */}
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => handleFilterChange(() => setOrder(o => o === 'asc' ? 'desc' : 'asc'))}
          title={order === 'asc' ? 'Ascending' : 'Descending'}
        >
          {order === 'asc' ? '↑ Asc' : '↓ Desc'}
        </button>
      </div>

      {/* Task list */}
      {loading ? (
        <div className={styles.loadingWrap}>
          <div className="spinner" />
          <span style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>Loading tasks...</span>
        </div>
      ) : tasks.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">🗂</div>
            <p style={{ fontWeight: 600, color: 'var(--color-text)', fontSize: '1rem' }}>
              {search || status ? 'No tasks match your filters' : 'No tasks yet'}
            </p>
            <p style={{ fontSize: '0.875rem' }}>
              {search || status
                ? 'Try adjusting your search or filters.'
                : 'Create your first task to get started.'}
            </p>
            {!search && !status && (
              <Link href="/dashboard/tasks/new" className="btn btn-primary btn-sm">
                Create a task
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className={`card ${styles.taskList}`}>
          {tasks.map((task, i) => (
            <div
              key={task.id}
              className={`${styles.taskRow} ${i < tasks.length - 1 ? styles.taskRowBorder : ''} ${task.status === 'done' ? styles.taskRowDone : ''}`}
            >
              {/* Checkbox (mark done) */}
              <button
                className={`${styles.checkbox} ${task.status === 'done' ? styles.checkboxDone : ''}`}
                onClick={() => markDone(task)}
                title={task.status === 'done' ? 'Mark as incomplete' : 'Mark as done'}
              >
                {task.status === 'done' && '✓'}
              </button>

              {/* Task info */}
              <div
                className={styles.taskInfo}
                onClick={() => router.push(`/dashboard/tasks/${task.id}`)}
                style={{ cursor: 'pointer', flex: 1 }}
              >
                <span className={styles.taskTitle}>{task.title}</span>
                <div className={styles.taskMeta}>
                  <span className={`badge badge-${task.status === 'in_progress' ? 'progress' : task.status}`}>
                    {formatStatus(task.status)}
                  </span>
                  <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                  {task.due_date && (
                    <span className={styles.dueDate}>
                      Due {format(new Date(task.due_date), 'MMM d, yyyy')}
                    </span>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className={styles.taskActions}>
                <Link
                  href={`/dashboard/tasks/${task.id}/edit`}
                  className="btn btn-ghost btn-icon btn-sm"
                  title="Edit task"
                >
                  ✎
                </Link>
                <button
                  className="btn btn-ghost btn-icon btn-sm"
                  style={{ color: '#DC2626' }}
                  onClick={() => handleDelete(task)}
                  disabled={deleting === task.id}
                  title="Delete task"
                >
                  {deleting === task.id ? '…' : '✕'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className={styles.pagination}>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setPage(p => p - 1)}
            disabled={page <= 1}
          >
            ← Previous
          </button>

          <span className={styles.pageInfo}>
            Page {page} of {totalPages}
          </span>

          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setPage(p => p + 1)}
            disabled={page >= totalPages}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  )
}

function formatStatus(s) {
  if (s === 'in_progress') return 'In Progress'
  if (s === 'todo')        return 'To Do'
  if (s === 'done')        return 'Done'
  return s
}
