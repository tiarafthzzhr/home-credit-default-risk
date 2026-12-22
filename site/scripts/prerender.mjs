// Injects the server-rendered hero into dist/index.html, inlines the CSS and preloads the Latin fonts,
// so the first paint does not wait for JavaScript. Run after `vite build` and `vite build --ssr`.
import { readFileSync, writeFileSync, readdirSync, rmSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const ssrDir = join(root, 'dist-ssr')
const ssrEntry = readdirSync(ssrDir).find((f) => /^entry-server\.m?js$/.test(f))
if (!ssrEntry) throw new Error('dist-ssr/entry-server.js not found: run vite build --ssr first')
const { render } = await import(pathToFileURL(join(ssrDir, ssrEntry)).href)

let html = readFileSync(join(dist, 'index.html'), 'utf8')
const appHtml = render()
if (!html.includes('<div id="root"></div>')) throw new Error('root placeholder not found in dist/index.html')
html = html.replace('<div id="root"></div>', () => `<div id="root">${appHtml}</div>`)

const css = html.match(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/)
if (css) html = html.replace(css[0], () => `<style>${readFileSync(join(dist, css[1]), 'utf8')}</style>`)

const fonts = readdirSync(join(dist, 'assets')).filter((f) => /^geist(-mono)?-latin-wght-normal-.+\.woff2$/.test(f))
html = html.replace('</head>', () => fonts.map((f) => `<link rel="preload" href="/assets/${f}" as="font" type="font/woff2" crossorigin>`).join('') + '</head>')

writeFileSync(join(dist, 'index.html'), html)
rmSync(ssrDir, { recursive: true, force: true })
console.log(`prerender: ${appHtml.length.toLocaleString('en-US')} chars of HTML, CSS inlined: ${Boolean(css)}, fonts preloaded: ${fonts.length}`)
