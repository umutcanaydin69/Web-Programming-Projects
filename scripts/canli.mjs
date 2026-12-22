/**
 * Canlı ortam: site ve Express API tek serviste, tek adreste çalışır.
 *   node scripts/canli.mjs build  → API'yi açar, siteyi derler (SSG sayfaları kategori menüsünü API'den alır)
 *   node scripts/canli.mjs start  → API'yi içeride, siteyi PORT'ta başlatır
 * Tarayıcı yalnızca siteye bağlanır; `/api/**` istekleri nuxt.config.ts'teki vekil kuralıyla API'ye gider.
 */
import { spawn } from 'node:child_process'

const mode = process.argv[2]
if (mode !== 'build' && mode !== 'start') {
  console.error('Kullanım: node scripts/canli.mjs build|start')
  process.exit(1)
}

const apiPort = process.env.API_PORT ?? '3001'
const port = process.env.PORT ?? '3000'
const env = {
  ...process.env,
  NODE_ENV: 'production',
  API_PORT: apiPort,
  PORT: port,
  NUXT_PUBLIC_API_BASE: '/api',
  // Render, sitenin adresini RENDER_EXTERNAL_URL ile verir
  NUXT_PUBLIC_SITE_URL: process.env.NUXT_PUBLIC_SITE_URL ?? process.env.RENDER_EXTERNAL_URL ?? `http://localhost:${port}`,
}

const run = (args) => spawn(process.execPath, args, { env, stdio: 'inherit' })

const api = run(['--import', 'tsx', 'server-api/src/index.ts'])
let site

function stop(code) {
  site?.kill()
  api.kill()
  process.exit(code)
}

api.on('exit', (code) => stop(code || 1))
process.on('SIGINT', () => stop(0))
process.on('SIGTERM', () => stop(0))

async function waitForApi() {
  for (let i = 0; i < 60; i++) {
    const ready = await fetch(`http://127.0.0.1:${apiPort}/api/health`).then((r) => r.ok, () => false)
    if (ready) return
    await new Promise((resolve) => setTimeout(resolve, 500))
  }
  console.error('API 30 saniyede açılmadı.')
  stop(1)
}

await waitForApi()
site = run(mode === 'build' ? ['node_modules/nuxt/bin/nuxt.mjs', 'build'] : ['.output/server/index.mjs'])
site.on('exit', (code) => stop(code ?? 1))
