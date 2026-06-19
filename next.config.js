/** @type {import('next').NextConfig} */
const nextConfig = {
  // API calls go to our Go backend
  async rewrites() {
    return []
  },
}

module.exports = nextConfig
