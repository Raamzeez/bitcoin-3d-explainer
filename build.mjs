import { build } from 'esbuild'
import { readdirSync, readFileSync as read, writeFileSync, mkdirSync } from 'node:fs'

const frames = Object.fromEntries(
  readdirSync('assets/frames')
    .filter((n) => n.endsWith('.webp'))
    .map((name) => [name.split('.')[0], read('assets/frames/' + name).toString('base64')]),
)
const bundle = await build({
  define: { OFFLINE_FRAMES: JSON.stringify(frames) },
  entryPoints: ['src/main.js'],
  bundle: true,
  write: false,
  minify: true,
  format: 'iife',
  legalComments: 'none',
})
const font = read('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2').toString(
  'base64',
)
const licenses = ['three', '@fontsource-variable/inter', '@noble/hashes']
  .map((name) => read('node_modules/' + name + '/LICENSE', 'utf8'))
  .join('\n')
const script = bundle.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')
const template = read('src/layout.html', 'utf8')
const css = read('src/style.css', 'utf8')
function page(style) {
  return template
    .replace('/*style*/', () => style.replace('FONTDATA', font))
    .replace('/*javascript*/', () => script)
    .replace('<!--licenses-->', () => '<!--\n' + licenses + '\n-->')
}
writeFileSync('index.html', page(css))
// The embedded viewer measures the document's natural height.
mkdirSync('tmp', { recursive: true })
const embedded = page(css.replace(/[0-9.]+s?vh/g, (n) => parseFloat(n) * 8 + 'px'))
writeFileSync('tmp/inline.html', embedded.replace('<body>', '<body class="embed">'))
