'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { authAPI, saveAuth } from '@/lib/api'
import styles from '../login/form.module.css'

export default function SignupPage() {
  const router = useRouter()

  const [name, setName]         = useState('')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors]     = useState({})
  const [loading, setLoading]   = useState(false)

  function validate() {
    const errs = {}
    if (!name.trim() || name.length < 2)    errs.name     = 'Name must be at least 2 characters'
    if (!email.trim())                       errs.email    = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(email))   errs.email    = 'Enter a valid email'
    if (!password || password.length < 6)   errs.password = 'Password must be at least 6 characters'
    return errs
  }

  async function handleSubmit(e) {
    e.preventDefault()

    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    setErrors({})
    setLoading(true)

    try {
      const res = await authAPI.signup({ name, email, password })
      const { token, user } = res.data

      saveAuth(token, user)
      toast.success('Account created! Welcome to TaskFlow.')
      router.push('/dashboard')
    } catch (err) {
      const msg = err.response?.data?.error || 'Signup failed. Please try again.'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.formCard}>
      <div className={styles.formHeader}>
        <h1 className={styles.title}>Create your account</h1>
        <p className={styles.subtitle}>Start organizing your work with TaskFlow</p>
      </div>

      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        <div className="form-group">
          <label className="form-label" htmlFor="name">Full name</label>
          <input
            id="name"
            type="text"
            className={`form-input ${errors.name ? 'error' : ''}`}
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
          />
          {errors.name && <span className="form-error">{errors.name}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="email">Email address</label>
          <input
            id="email"
            type="email"
            className={`form-input ${errors.email ? 'error' : ''}`}
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
          {errors.email && <span className="form-error">{errors.email}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            className={`form-input ${errors.password ? 'error' : ''}`}
            placeholder="At least 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />
          {errors.password && <span className="form-error">{errors.password}</span>}
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: '100%', justifyContent: 'center', marginTop: '4px' }}
          disabled={loading}
        >
          {loading ? (
            <>
              <div className="spinner" style={{ width: 16, height: 16 }} />
              Creating account...
            </>
          ) : 'Create account'}
        </button>
      </form>

      <p className={styles.switchLink}>
        Already have an account?{' '}
        <Link href="/auth/login">Sign in</Link>
      </p>
    </div>
  )
}
