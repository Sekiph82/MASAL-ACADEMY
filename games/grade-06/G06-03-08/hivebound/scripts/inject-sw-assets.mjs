import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const outputDir = process.env.MASAL_OUTPUT_DIR ? path.resolve(process.cwd(), process.env.MASAL_OUTPUT_DIR) : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '.output')
const root = path.join(outputDir, 'public')
const assetsDir = path.join(root, '_nuxt')
const workerPath = path.join(root, 'sw.js')
const baseURL = process.env.NUXT_APP_BASE_URL || '/'
if (!baseURL.startsWith('/') || baseURL.startsWith('//') || !baseURL.endsWith('/')) {
  throw new Error(`NUXT_APP_BASE_URL must be a same-origin path with a trailing slash, got ${JSON.stringify(baseURL)}`)
}

async function filesUnder(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  const nested = await Promise.all(entries.map(async (entry) => {
    const fullPath = path.join(dir, entry.name)
    return entry.isDirectory() ? filesUnder(fullPath) : [fullPath]
  }))
  return nested.flat()
}

const assets = (await filesUnder(assetsDir))
  .map(file => `${baseURL}${path.relative(root, file).split(path.sep).join('/')}`)
  .sort()

if (assets.length === 0) throw new Error(`No Nuxt build assets found under ${assetsDir}`)

const source = await readFile(workerPath, 'utf8')
const placeholder = 'const BUILD_ASSETS = []'
if (!source.includes(placeholder)) throw new Error(`Service worker does not contain ${placeholder}`)
const basePlaceholder = "const APP_BASE = '/'"
if (!source.includes(basePlaceholder)) throw new Error(`Service worker does not contain ${basePlaceholder}`)
const builtWorker = source
  .replace(basePlaceholder, `const APP_BASE = ${JSON.stringify(baseURL)}`)
  .replace(placeholder, `const BUILD_ASSETS = ${JSON.stringify(assets)}`)
await writeFile(workerPath, builtWorker, 'utf8')

const manifestPath = path.join(root, 'manifest.webmanifest')
const manifest = JSON.parse(await readFile(manifestPath, 'utf8'))
manifest.start_url = baseURL
manifest.scope = baseURL
manifest.icons = manifest.icons.map(icon => ({
  ...icon,
  src: `${baseURL}${icon.src.replace(/^\/+/, '')}`,
}))
await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8')

console.log(`Injected ${assets.length} Nuxt assets and PWA base ${baseURL} into ${path.relative(root, workerPath)}`)
