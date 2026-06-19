'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { isLoggedIn, getStoredUser, clearAuth } from '@/lib/api'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import styles from './dashboard.module.css'

export default function DashboardLayout({ children }) {
  const router   = useRouter()
  const pathname = usePathname()

  // Guard: redirect to login if not authenticated
  useEffect(() => {
    if (!isLoggedIn()) {
      router.replace('/auth/login')
    }
  }, [router])

  const user = getStoredUser()

  function handleLogout() {
    clearAuth()
    router.push('/auth/login')
  }

  const navItems = [
    { href: '/dashboard',           label: 'Overview',   icon: '◈' },
    { href: '/dashboard/tasks',     label: 'All Tasks',  icon: '✦' },
    { href: '/dashboard/tasks/new', label: 'New Task',   icon: '+' },
  ]

  return (
    <div className={styles.layout}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        {/* Brand */}
        <div className={styles.brand}>
          <span className={styles.brandIcon}>✦</span>
          <span className={styles.brandName}>TaskFlow</span>
        </div>

        {/* Navigation */}
        <nav className={styles.nav}>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.navItem} ${pathname === item.href ? styles.navItemActive : ''}`}
            >
              <span className={styles.navIcon}>{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        {/* User info + logout at bottom */}
        <div className={styles.sidebarFooter}>
          {user && (
            <div className={styles.userInfo}>
              <div className={styles.userAvatar}>
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <div className={styles.userDetails}>
                <span className={styles.userName}>{user.name}</span>
                <span className={styles.userRole}>{user.role}</span>
              </div>
            </div>
          )}
          <button onClick={handleLogout} className={`btn btn-ghost ${styles.logoutBtn}`}>
            Sign out
          </button>
        </div>
      </aside>

      {/* Main content area */}
      <main className={styles.main}>
        {children}
      </main>
    </div>
  )
}
