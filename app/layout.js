import './globals.css'
import { Toaster } from 'react-hot-toast'

export const metadata = {
  title: 'TaskFlow — Manage Your Work',
  description: 'A clean, fast task management app',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        {/* Toast notifications appear here */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              fontFamily: 'Inter, sans-serif',
              fontSize: '0.9rem',
              borderRadius: '10px',
              border: '1px solid #E2E8F0',
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.07)',
            },
          }}
        />
      </body>
    </html>
  )
}
