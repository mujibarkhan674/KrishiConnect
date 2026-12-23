// Renders launcher icons + splash screens into mobile-app/android.
// Usage: node branding/make-android-icons.cjs <node_modules dir containing sharp>
const path = require('path'), fs = require('fs')
const sharp = require(path.join(process.argv[2], 'sharp'))
const res = path.join(__dirname, '../mobile-app/android/app/src/main/res')
const rounded = path.join(__dirname, 'icon-rounded.svg')
const fg = path.join(__dirname, 'icon-foreground.svg')
const dens = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 }
;(async () => {
  for (const [d, s] of Object.entries(dens)) {
    const dir = path.join(res, `mipmap-${d}`), n = Math.round(48 * s), f = Math.round(108 * s)
    await sharp(rounded, { density: 900 }).resize(n, n).png().toFile(path.join(dir, 'ic_launcher.png'))
    const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${n}" height="${n}"><circle cx="${n / 2}" cy="${n / 2}" r="${n / 2}"/></svg>`)
    const sq = await sharp(path.join(__dirname, 'icon-square.svg'), { density: 900 }).resize(n, n).png().toBuffer()
    await sharp(mask).composite([{ input: sq, blend: 'in' }]).png().toFile(path.join(dir, 'ic_launcher_round.png'))
    await sharp(fg, { density: 900 }).resize(f, f).png().toFile(path.join(dir, 'ic_launcher_foreground.png'))
  }
  for (const d of fs.readdirSync(res).filter((x) => x.startsWith('drawable'))) {
    const file = path.join(res, d, 'splash.png')
    if (!fs.existsSync(file)) continue
    const { width: w, height: h } = await sharp(file).metadata()
    const s = Math.round(Math.min(w, h) * 0.32)
    const logo = await sharp(rounded, { density: 900 }).resize(s, s).png().toBuffer()
    await sharp({ create: { width: w, height: h, channels: 4, background: '#0d3a1e' } })
      .composite([{ input: logo, gravity: 'center' }]).png().toFile(file + '.tmp')
    fs.renameSync(file + '.tmp', file)
  }
  console.log('android icons + splash written')
})()
