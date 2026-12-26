import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const html = await readFile(join(dist, 'index.html'), 'utf8')
const { writeups } = JSON.parse(await readFile(join(dist, 'writeups.json'), 'utf8'))

for (const { slug } of writeups) {
  if (!/^[a-z0-9-]+$/.test(slug)) {
    throw new Error(`Invalid writeup slug: ${slug}`)
  }

  const directory = join(dist, 'writeups', slug)
  await mkdir(directory, { recursive: true })
  await writeFile(join(directory, 'index.html'), html)
}

console.log(`Generated direct entry pages for ${writeups.length} writeups.`)
