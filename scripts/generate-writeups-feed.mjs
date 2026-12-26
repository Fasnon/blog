import { writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const server = await createServer({
  appType: 'custom',
  logLevel: 'error',
  server: { middlewareMode: true },
})

try {
  const { writeups } = await server.ssrLoadModule('/src/data/writeups.ts')
  const { slugify } = await server.ssrLoadModule('/src/utils.ts')

  const entries = writeups.map(writeup => {
    const slug = slugify(writeup.title)
    return {
      slug,
      href: `/blog/writeups/${slug}`,
      title: writeup.title,
      excerpt: writeup.excerpt ?? writeup.description,
      ctf: writeup.ctf,
      cats: writeup.cats,
      datePosted: writeup.datePosted,
      favourite: writeup.favourite === true,
    }
  })

  if (new Set(entries.map(entry => entry.slug)).size !== entries.length) {
    throw new Error('Writeup slugs must be unique to generate the feed.')
  }

  const destination = fileURLToPath(new URL('../public/writeups.json', import.meta.url))
  await writeFile(destination, `${JSON.stringify({ version: 1, writeups: entries }, null, 2)}\n`)
  console.log(`Generated public/writeups.json with ${entries.length} writeups.`)
} finally {
  await server.close()
}
