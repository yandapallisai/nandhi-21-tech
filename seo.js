import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import react from '@vitejs/plugin-react'
import { createServer } from 'vite'
import { BRAND, CONTACT_EMAIL, CONTACT_PHONE, SEO, SERVICES, SITE_URL } from './src/content.js'
import { PALETTE } from './src/palette.js'

const site = SITE_URL.replace(/\/+$/, '')

function structuredData() {
  const id = site ? `${site}/#organization` : '#organization'
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': id,
        name: BRAND.legal,
        description: SEO.description,
        address: { '@type': 'PostalAddress', addressCountry: BRAND.location },
        ...(site && { url: `${site}/`, logo: `${site}/icon-512.png` }),
        ...(CONTACT_EMAIL && { email: CONTACT_EMAIL }),
        ...(CONTACT_PHONE && { telephone: CONTACT_PHONE }),
        knowsAbout: SERVICES.flatMap(({ tags }) => tags),
        makesOffer: SERVICES.map(({ name, body }) => ({
          '@type': 'Offer',
          itemOffered: { '@type': 'Service', name, description: body },
        })),
      },
      {
        '@type': 'WebSite',
        name: BRAND.legal,
        inLanguage: 'en',
        publisher: { '@id': id },
        ...(site && { url: `${site}/` }),
      },
    ],
  }
}

function headTags() {
  const meta = (attrs) => ({ tag: 'meta', attrs, injectTo: 'head' })
  return [
    { tag: 'title', children: SEO.title, injectTo: 'head' },
    meta({ name: 'description', content: SEO.description }),
    meta({ name: 'robots', content: 'index, follow, max-image-preview:large' }),
    meta({ property: 'og:type', content: 'website' }),
    meta({ property: 'og:site_name', content: BRAND.legal }),
    meta({ property: 'og:title', content: SEO.title }),
    meta({ property: 'og:description', content: SEO.description }),
    meta({ property: 'og:locale', content: 'en_IN' }),
    // Sharing pictures only work with the full address.
    ...(site ? [
      { tag: 'link', attrs: { rel: 'canonical', href: `${site}/` }, injectTo: 'head' },
      meta({ property: 'og:url', content: `${site}/` }),
      meta({ property: 'og:image', content: `${site}/share.jpg` }),
      meta({ property: 'og:image:width', content: '1200' }),
      meta({ property: 'og:image:height', content: '630' }),
      meta({ property: 'og:image:alt', content: SEO.imageAlt }),
    ] : []),
    meta({ name: 'twitter:card', content: 'summary_large_image' }),
    {
      tag: 'script',
      attrs: { type: 'application/ld+json' },
      children: JSON.stringify(structuredData()).replace(/</g, '\\u003c'),
      injectTo: 'head',
    },
  ]
}

// The page's text as HTML, so it can be read before (or without) running JavaScript.
async function renderPage(base) {
  const server = await createServer({
    configFile: false,
    base,
    mode: 'production',
    logLevel: 'error',
    appType: 'custom',
    plugins: [react()],
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  try {
    const { default: App } = await server.ssrLoadModule('/src/App.jsx')
    return renderToString(createElement(App))
  } finally {
    await server.close()
  }
}

// Search and sharing tags, robots.txt and sitemap.xml, all from src/content.js.
export default function seo() {
  let building = false
  let base = '/'

  // The first screen's fonts and 3D code start downloading with the page, not after it.
  const preloads = (bundle) => Object.keys(bundle).flatMap((file) => {
    const href = base + file
    if (/\/scene-.*\.js$/.test(file)) {
      return { tag: 'link', attrs: { rel: 'modulepreload', crossorigin: true, href }, injectTo: 'head' }
    }
    if (/\/(archivo-latin-wdth|instrument-serif-latin)-.*\.woff2$/.test(file)) {
      return { tag: 'link', attrs: { rel: 'preload', as: 'font', type: 'font/woff2', crossorigin: true, href }, injectTo: 'head' }
    }
    return []
  })

  return {
    name: 'nandi-seo',
    configResolved(config) {
      building = config.command === 'build'
      base = config.base
    },
    transformIndexHtml: {
      order: 'post',
      async handler(html, { bundle }) {
        if (!building) return { html, tags: headTags() }
        const colors = Object.entries(PALETTE).map(([name, color]) => `--${name}:${color}`).join(';')
        const page = await renderPage(base)
        return {
          html: html
            .replace('<div id="root"></div>', () => `<div id="root">${page}</div>`)
            .replace('</head>', `  <style>:root{${colors}}</style>\n  </head>`),
          tags: [...headTags(), ...preloads(bundle)],
        }
      },
    },
    generateBundle() {
      if (!site) {
        this.warn('SITE_URL in src/content.js is empty: no canonical link, sharing picture or sitemap.')
        return
      }
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${site}/</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>\n</urlset>\n`,
      })
    },
  }
}
