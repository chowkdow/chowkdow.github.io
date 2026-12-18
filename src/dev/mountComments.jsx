import { createRoot } from 'react-dom/client'
import CommentTool from './CommentTool.jsx'

// the comment tool in its own root, outside the site's own React tree, so
// it never touches the site (loaded only by the dev server - see main.jsx)
const host = document.createElement('div')
document.body.appendChild(host)
createRoot(host).render(<CommentTool />)
