import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './app'
import { iconUrl } from './assets'

// ServiceDOOM icon as the browser tab icon when the page is opened on its own.
const favicon = document.createElement('link')
favicon.rel = 'icon'
favicon.type = 'image/svg+xml'
favicon.href = iconUrl
document.head.appendChild(favicon)

const root = document.getElementById('root')
if (root) {
    createRoot(root).render(<App />)
}
