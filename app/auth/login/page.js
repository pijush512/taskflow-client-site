// 'use client'

// import { useState } from 'react'
// import { useRouter } from 'next/navigation'
// import Link from 'next/link'
// import toast from 'react-hot-toast'
// import { authAPI, saveAuth } from '@/lib/api'
// import styles from './form.module.css'

// export default function LoginPage() {
//   const router = useRouter()

//   // Form field values
//   const [email, setEmail]       = useState('')
//   const [password, setPassword] = useState('')

//   // Client-side validation errors
//   const [errors, setErrors]     = useState({})

//   // Loading state while API call is in progress
//   const [loading, setLoading]   = useState(false)

//   // Validate before submitting
//   function validate() {
//     const errs = {}
//     if (!email.trim())          errs.email    = 'Email is required'
//     else if (!/\S+@\S+\.\S+/.test(email)) errs.email = 'Enter a valid email'
//     if (!password)              errs.password = 'Password is required'
//     return errs
//   }

//   async function handleSubmit(e) {
//     e.preventDefault()

//     // Check client-side errors first
//     const errs = validate()
//     if (Object.keys(errs).length > 0) {
//       setErrors(errs)
//       return
//     }
//     setErrors({})
//     setLoading(true)

//     try {
//       const res = await authAPI.login({ email, password })
//       const { token, user } = res.data

//       // Save token + user to localStorage so page refresh keeps login
//       saveAuth(token, user)

//       toast.success(`Welcome back, ${user.name}!`)
//       router.push('/dashboard')
//     } catch (err) {
//       const msg = err.response?.data?.error || 'Login failed. Please try again.'
//       toast.error(msg)
//     } finally {
//       setLoading(false)
//     }
//   }

//   return (
//     <div className={styles.formCard}>
//       <div className={styles.formHeader}>
//         <h1 className={styles.title}>Welcome back</h1>
//         <p className={styles.subtitle}>Sign in to your TaskFlow account</p>
//       </div>

//       <form onSubmit={handleSubmit} className={styles.form} noValidate>
//         <div className="form-group">
//           <label className="form-label" htmlFor="email">Email address</label>
//           <input
//             id="email"
//             type="email"
//             className={`form-input ${errors.email ? 'error' : ''}`}
//             placeholder="you@example.com"
//             value={email}
//             onChange={(e) => setEmail(e.target.value)}
//             autoComplete="email"
//           />
//           {errors.email && <span className="form-error">{errors.email}</span>}
//         </div>

//         <div className="form-group">
//           <label className="form-label" htmlFor="password">Password</label>
//           <input
//             id="password"
//             type="password"
//             className={`form-input ${errors.password ? 'error' : ''}`}
//             placeholder="Enter your password"
//             value={password}
//             onChange={(e) => setPassword(e.target.value)}
//             autoComplete="current-password"
//           />
//           {errors.password && <span className="form-error">{errors.password}</span>}
//         </div>

//         <button
//           type="submit"
//           className="btn btn-primary"
//           style={{ width: '100%', justifyContent: 'center', marginTop: '4px' }}
//           disabled={loading}
//         >
//           {loading ? (
//             <>
//               <div className="spinner" style={{ width: 16, height: 16 }} />
//               Signing in...
//             </>
//           ) : 'Sign in'}
//         </button>
//       </form>

//       <p className={styles.switchLink}>
//         Don&apos;t have an account?{' '}
//         <Link href="/auth/signup">Create one</Link>
//       </p>
//     </div>
//   )
// }



'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { authAPI, saveAuth } from '@/lib/api'
import styles from './form.module.css'

export default function LoginPage() {
  const router = useRouter()

  // Form field values with default credentials
  const [email, setEmail]       = useState('mica@gmail.com')
  const [password, setPassword] = useState('123456')

  // Client-side validation errors
  const [errors, setErrors]     = useState({})

  // Loading state while API call is in progress
  const [loading, setLoading]   = useState(false)

  // Validate before submitting
  function validate() {
    const errs = {}
    if (!email.trim())          errs.email    = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = 'Enter a valid email'
    if (!password)              errs.password = 'Password is required'
    return errs
  }

  async function handleSubmit(e) {
    e.preventDefault()

    // Check client-side errors first
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    setErrors({})
    setLoading(true)

    try {
      const res = await authAPI.login({ email, password })
      const { token, user } = res.data

      // Save token + user to localStorage so page refresh keeps login
      saveAuth(token, user)

      toast.success(`Welcome back, ${user.name}!`)
      router.push('/dashboard')
    } catch (err) {
      const msg = err.response?.data?.error || 'Login failed. Please try again.'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.formCard}>
      <div className={styles.formHeader}>
        <h1 className={styles.title}>Welcome back</h1>
        <p className={styles.subtitle}>Sign in to your TaskFlow account</p>
      </div>

      <form onSubmit={handleSubmit} className={styles.form} noValidate>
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
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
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
              Signing in...
            </>
          ) : 'Sign in'}
        </button>
      </form>

      <p className={styles.switchLink}>
        Don&apos;t have an account?{' '}
        <Link href="/auth/signup">Create one</Link>
      </p>
    </div>
  )
}
