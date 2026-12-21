import sharp from 'sharp'
import { readFileSync } from 'node:fs'
const svg = readFileSync(new URL('../public/icon.svg', import.meta.url))
const out = (n, s) => sharp(svg, { density: 384 }).resize(s, s).png().toFile(new URL(`../public/${n}`, import.meta.url).pathname)
await Promise.all([out('icon-192.png', 192), out('icon-512.png', 512), out('apple-touch-icon.png', 180)])
console.log('ícones gerados')
