/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false, // Disarankan false saat development dengan socket.io agar tidak double koneksi
}

module.exports = nextConfig
