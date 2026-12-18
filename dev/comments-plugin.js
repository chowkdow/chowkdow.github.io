import fs from 'node:fs'
import path from 'node:path'

// the comment tool's store (dev only): the page's notes kept in
// comments.json at the project's root, read and written through /__comments.
// Claude reads the same file when asked to "check comments"
export default function commentsPlugin() {
  let file
  const read = () => {
    try {
      return JSON.parse(fs.readFileSync(file, 'utf8'))
    } catch {
      return []
    }
  }
  return {
    name: 'portfolio-comments',
    apply: 'serve',
    configResolved(config) {
      file = path.join(config.root, 'comments.json')
    },
    configureServer(server) {
      // (writing it shouldn't reload the page)
      server.watcher.unwatch(file)
      server.middlewares.use('/__comments', (req, res) => {
        if (req.method === 'GET') {
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(read()))
          return
        }
        if (req.method === 'PUT') {
          let body = ''
          req.on('data', (chunk) => (body += chunk))
          req.on('end', () => {
            try {
              const list = JSON.parse(body)
              if (!Array.isArray(list)) throw new Error('not a list')
              // (written whole, in one go)
              fs.writeFileSync(file, JSON.stringify(list, null, 2) + '\n')
              res.statusCode = 204
              res.end()
            } catch (e) {
              res.statusCode = 400
              res.end(String(e))
            }
          })
          return
        }
        res.statusCode = 405
        res.end()
      })
    },
  }
}
