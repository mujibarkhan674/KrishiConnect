// Renders PWA / Apple touch icons into frontend/public.
// Usage: node branding/make-web-icons.cjs <node_modules dir containing sharp>
const path = require('path')
const sharp = require(path.join(process.argv[2], 'sharp'))
const pub = path.join(__dirname, '../frontend/public')
const sq = path.join(__dirname, 'icon-square.svg')
;(async () => {
  const r = (n, out) => sharp(sq, { density: 900 }).resize(n, n).png().toFile(path.join(pub, out))
  await r(180, 'apple-touch-icon.png')
  await r(192, 'icon-192.png')
  await r(512, 'icon-512.png')
  console.log('web icons written')
})()
