import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import sharp from 'sharp'
import { projects, services, webpVariant } from '../dist-ssr/entry-server.js'

const site = 'https://www.grupoarqsa.com'
const routes = ['/', ...projects.map((p) => `/proyectos/${p.slug}`), ...services.map((s) => `/servicios/${s.slug}`)]
const pageAt = (route) => fs.readFileSync(route === '/' ? 'dist/index.html' : path.join('dist', `${route}.html`), 'utf8')
const home = pageAt('/')
const titles = new Set()

for (const route of routes) {
  test(`${route}: complete static HTML, unique SEO and valid local assets`, () => {
    const html = pageAt(route)
    const head = html.split('</head>')[0]
    const title = [...head.matchAll(/<title>(.*?)<\/title>/g)]
    assert.equal(title.length, 1)
    assert.match(title[0][1], /GRUPO ARQSA/)
    assert.ok(!titles.has(title[0][1]), 'title must be unique')
    titles.add(title[0][1])
    assert.equal((head.match(/name="description"/g) || []).length, 1)
    assert.equal((head.match(/rel="canonical"/g) || []).length, 1)
    assert.ok(head.includes(`href="${site}${route}"`))
    assert.match(head, /property="og:image"/)
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1)
    assert.ok(!html.includes('ARQSA Arquitectos'))

    for (const [, src] of html.matchAll(/(?:src|href)="(\/(?!\/)[^"?#]*)/g)) {
      if (src === '' || src === '/') continue
      const target = path.join('dist', src)
      assert.ok(fs.existsSync(target) || fs.existsSync(`${target}.html`), `Missing ${src}`)
    }
    for (const [, href] of html.matchAll(/href="\/?#([^"?]+)"/g)) {
      const document = href === 'main-content' ? html : home
      assert.ok(document.includes(`id="${href}"`), `Missing anchor ${href}`)
    }
  })
}

test('hero uses a single sunset image sized for the light masks, separate from the portfolio', async () => {
  const hero = home.split('<section id="hero"')[1].split('</section>')[0]
  const src = '/images/casa-peraza-atardecer.webp'
  assert.equal((hero.match(/<img /g) || []).length, 1)
  assert.ok(hero.includes(`src="${src}"`))
  assert.match(hero, /fetchpriority="high"/i)
  assert.match(hero, /href="\/proyectos\/casa-peraza"/)
  const { width, height } = await sharp(path.join('dist', src)).metadata()
  assert.deepEqual([width, height], [1672, 941])
  assert.ok(!pageAt('/proyectos/casa-peraza').includes(src))
  assert.ok(pageAt('/proyectos/casa-peraza').includes('/images/projects/casa-peraza/01-1600.webp'))
})

test('portfolio frames show the full image in each available size', async () => {
  const grid = home.split('<section id="projects"')[1].split('</section>')[0]
  const images = [...grid.matchAll(/<img [^>]*>/g)].map(([tag]) => tag)
  assert.equal(images.length, projects.length)
  for (const [index, project] of projects.entries()) {
    const image = images[index]
    assert.match(image, /object-contain/)
    for (const size of [800, 1600]) {
      const url = webpVariant(project.heroImage, size)
      assert.ok(image.includes(url), `Missing variant: ${url}`)
      const { width, height } = await sharp(path.join('dist', url)).metadata()
      assert.ok(Math.abs(width / height - (project.imageRatio ?? 16 / 9)) < 0.003, url)
    }
  }
})

test('every project image has a unique local display filter on each page', () => {
  for (const route of routes) {
    const html = pageAt(route)
    const ids = [...html.matchAll(/<filter id="([^"]+)"/g)].map(([, id]) => id)
    const images = [...html.matchAll(/<img [^>]*src="\/images\/projects\/[^"]+\.webp"[^>]*>/g)]
    assert.equal(new Set(ids).size, images.length, route)
    for (const [image] of images) {
      const ref = image.match(/filter:url\(#([^)]+)\)/)?.[1]
      assert.ok(ids.includes(ref), `Missing filter on ${route}: ${image}`)
    }
  }
})

test('clinic design and work record have distinct URLs and captions', () => {
  const clinic = pageAt('/proyectos/clinica-1802')
  const render = '/images/projects/clinica-1802/render-1600.webp'
  assert.ok(clinic.includes(render) && home.includes(render))
  assert.match(clinic, /Render de diseño/)
  assert.match(clinic, /01\.jpg[^]*Registro de obra/)
  assert.ok(fs.readFileSync('dist/sitemap.xml', 'utf8').includes(render))
})

test('sitemap includes all public routes and no administration', () => {
  const sitemap = fs.readFileSync('dist/sitemap.xml', 'utf8')
  assert.equal((sitemap.match(/<loc>/g) || []).length, routes.length)
  for (const route of routes) assert.ok(sitemap.includes(`<loc>${site}${route}</loc>`))
  assert.ok(!sitemap.includes('/admin'))
  assert.ok(!fs.existsSync('dist/admin'))
  const config = JSON.parse(fs.readFileSync('vercel.json', 'utf8'))
  assert.ok(!config.rewrites?.length, 'Do not restore the SPA catch-all or old admin proxy')
})

test('contact is an explicit WhatsApp handoff, not a mailto form', () => {
  const source = fs.readFileSync('src/components/sections/Contact.tsx', 'utf8')
  assert.match(source, /Continuar en WhatsApp/)
  assert.match(source, /whatsappLink\(summary\)/)
  assert.ok(!source.includes('window.open'))
  const chat = fs.readFileSync('src/components/ui/ChatBot.tsx', 'utf8')
  assert.ok(!chat.includes('window.open'))
  assert.ok(!chat.includes('En línea'))
  assert.ok(!chat.includes('Se abrio WhatsApp'))
})
