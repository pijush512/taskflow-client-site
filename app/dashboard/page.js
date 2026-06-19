'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { tasksAPI } from '@/lib/api'
import { getStoredUser } from '@/lib/api'
import styles from './overview.module.css'

export default function DashboardPage() {
  const [stats, setStats]   = useState({ total: 0, todo: 0, inProgress: 0, done: 0 })
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)

  const user = getStoredUser()

  useEffect(() => {
    async function loadData() {
      try {
        // Fetch all tasks to compute stats
        const [allRes, todoRes, progressRes, doneRes] = await Promise.all([
          tasksAPI.list({ limit: 5, sort_by: 'created_at', order: 'desc' }),
          tasksAPI.list({ status: 'todo',        limit: 1 }),
          tasksAPI.list({ status: 'in_progress', limit: 1 }),
          tasksAPI.list({ status: 'done',        limit: 1 }),
        ])

        setStats({
          total:      allRes.data.total,
          todo:       todoRes.data.total,
          inProgress: progressRes.data.total,
          done:       doneRes.data.total,
        })
        setRecent(allRes.data.tasks)
      } catch (e) {
        console.error('Failed to load dashboard data', e)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  if (loading) {
    return (
      <div className={styles.loadingWrap}>
        <div className="spinner" />
      </div>
    )
  }

  const statCards = [
    { label: 'Total Tasks',  value: stats.total,      color: 'var(--color-primary)', bg: 'var(--color-primary-light)' },
    { label: 'To Do',        value: stats.todo,        color: '#475569',              bg: '#F1F5F9' },
    { label: 'In Progress',  value: stats.inProgress,  color: '#1D4ED8',              bg: '#DBEAFE' },
    { label: 'Completed',    value: stats.done,        color: '#15803D',              bg: '#DCFCE7' },
  ]

  return (
    <div>
      {/* Page header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.greeting}>
            Good {getGreeting()}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className={styles.greetingSub}>Here's what's happening with your tasks today.</p>
        </div>
        <Link href="/dashboard/tasks/new" className="btn btn-primary">
          + New Task
        </Link>
      </div>

      {/* Stats grid */}
      <div className={styles.statsGrid}>
        {statCards.map((s) => (
          <div key={s.label} className={`card ${styles.statCard}`}>
            <div className={styles.statIcon} style={{ background: s.bg, color: s.color }}>
              {s.value}
            </div>
            <span className={styles.statLabel}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Recent tasks */}
      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>Recent Tasks</h2>
          <Link href="/dashboard/tasks" className="btn btn-secondary btn-sm">
            View all
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <p style={{ fontWeight: 500, color: 'var(--color-text)' }}>No tasks yet</p>
              <p style={{ fontSize: '0.875rem' }}>
                Create your first task to get started.
              </p>
              <Link href="/dashboard/tasks/new" className="btn btn-primary btn-sm">
                Create a task
              </Link>
            </div>
          </div>
        ) : (
          <div className={`card ${styles.recentList}`}>
            {recent.map((task, i) => (
              <Link
                key={task.id}
                href={`/dashboard/tasks/${task.id}`}
                className={`${styles.recentItem} ${i < recent.length - 1 ? styles.recentItemBorder : ''}`}
              >
                <div className={styles.recentInfo}>
                  <span className={styles.recentTitle}>{task.title}</span>
                  <div className={styles.recentMeta}>
                    <span className={`badge badge-${task.status === 'in_progress' ? 'progress' : task.status}`}>
                      {formatStatus(task.status)}
                    </span>
                    <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                  </div>
                </div>
                <span className={styles.recentArrow}>→</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  return 'evening'
}

function formatStatus(status) {
  if (status === 'in_progress') return 'In Progress'
  if (status === 'todo')        return 'To Do'
  if (status === 'done')        return 'Done'
  return status
}
