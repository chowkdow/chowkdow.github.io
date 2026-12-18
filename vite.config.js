import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import commentsPlugin from './dev/comments-plugin.js'

// https://vite.dev/config/
export default defineConfig({
  // (the comment tool's store only runs with the dev server)
  plugins: [react(), commentsPlugin()],
  server: {
    watch: { ignored: ['**/comments.json'] },
  },
})
