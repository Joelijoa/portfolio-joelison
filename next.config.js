/** @type {import('next').NextConfig} */
const nextConfig = {
  // Dossier de build surchargeable : permet de vérifier un build sans écraser celui de `npm run dev`.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: {
    domains: [],
  },
}

module.exports = nextConfig
