import styles from './auth.module.css'

export default function AuthLayout({ children }) {
  return (
    <div className={styles.authWrapper}>
      {/* Brand mark in top-left */}
      <div className={styles.brand}>
        <span className={styles.brandIcon}>✦</span>
        <span className={styles.brandName}>TaskFlow</span>
      </div>

      {/* Centered auth card */}
      <main className={styles.authMain}>
        {children}
      </main>

      {/* Decorative background blobs */}
      <div className={styles.blob1} aria-hidden="true" />
      <div className={styles.blob2} aria-hidden="true" />
    </div>
  )
}
