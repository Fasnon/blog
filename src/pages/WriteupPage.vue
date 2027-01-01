<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { writeups } from '@/data/writeups'
import MarkdownIt from 'markdown-it'
import { katex } from '@mdit/plugin-katex'
import hljs from 'highlight.js'
import { slugify } from '@/utils'
import 'highlight.js/styles/a11y-dark.css'
import 'katex/dist/katex.min.css'

const route = useRoute()
const router = useRouter()
const page = ref<HTMLElement | null>(null)
const md = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true,
}).use(katex)

function renderCode(source: string, language = '') {
  const highlighted = language && hljs.getLanguage(language)
    ? hljs.highlight(source, { language }).value
    : md.utils.escapeHtml(source)

  return '<div class="code-block">' +
    '<div class="code-toolbar">' +
    '<button type="button" data-code-action="copy" aria-label="Copy code">copy</button>' +
    '<button type="button" data-code-action="wrap" aria-label="Wrap code" aria-pressed="false">wrap</button>' +
    '</div><pre><code class="hljs">' + highlighted + '</code></pre></div>'
}

md.renderer.rules.fence = (tokens, index) => {
  const language = tokens[index].info.trim().split(/\s+/)[0]
  return renderCode(tokens[index].content, language)
}
md.renderer.rules.code_block = (tokens, index) => renderCode(tokens[index].content)

const writeup = computed(() =>
  writeups.find(w => slugify(w.title) === route.params.slug)
)
const suggestion = computed(() => {
  const index = writeups.findIndex(w => w === writeup.value)
  return index < 0 || writeups.length < 2 ? null : writeups[(index + 1) % writeups.length]
})

watch(() => route.params.slug, () => page.value?.scrollTo({ top: 0 }))

function openRandomWriteup() {
  const choices = writeups.filter(w => w !== writeup.value)
  if (!choices.length) return
  const choice = choices[Math.floor(Math.random() * choices.length)]
  router.push(`/writeups/${slugify(choice.title)}`)
}

function displayDate(date: string) {
  const [year, month, day] = date.split('-')
  return year && month && day ? [day, month, year].join('/') : date
}

type Section = { label: string; id: string }
const article = computed(() => {
  if (!writeup.value) return { content: '', sections: [] as Section[] }

  const tokens = md.parse(writeup.value.sourceUrl, {})
  for (const heading of [writeup.value.title, writeup.value.ctf]) {
    if (
      tokens[0]?.type === 'heading_open' &&
      tokens[1]?.type === 'inline' &&
      tokens[1].content.trim().toLowerCase() === heading.toLowerCase()
    ) {
      tokens.splice(0, 3)
    }
  }

  const sectionTag = tokens.some(token => token.type === 'heading_open' && token.tag === 'h2')
    ? 'h2'
    : 'h3'
  const sections: Section[] = []
  const ids = new Map<string, number>()

  for (let index = 0; index < tokens.length - 1; index++) {
    if (tokens[index].type !== 'heading_open' || tokens[index + 1].type !== 'inline') continue

    const label = tokens[index + 1].content
    const base = label.toLowerCase().normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'section'
    const count = (ids.get(base) ?? 0) + 1
    ids.set(base, count)
    const id = count === 1 ? base : base + '-' + count
    tokens[index].attrSet('id', id)
    if (tokens[index].tag === sectionTag) sections.push({ label, id })
  }

  return { content: md.renderer.render(tokens, md.options, {}), sections }
})
const content = computed(() => article.value.content)
const sections = computed(() => article.value.sections)

async function onMarkdownClick(event: MouseEvent) {
  if (!(event.target instanceof Element)) return
  const button = event.target.closest<HTMLButtonElement>('button[data-code-action]')
  const block = button?.closest<HTMLElement>('.code-block')
  const code = block?.querySelector('code')
  if (!button || !block || !code) return

  if (button.dataset.codeAction === 'wrap') {
    const wrapped = block.classList.toggle('is-wrapped')
    button.textContent = wrapped ? 'unwrap' : 'wrap'
    button.setAttribute('aria-pressed', String(wrapped))
    return
  }

  try {
    await navigator.clipboard.writeText(code.textContent ?? '')
    button.textContent = 'copied'
  } catch {
    button.textContent = 'failed'
  }
  window.setTimeout(() => {
    if (button.isConnected) button.textContent = 'copy'
  }, 1500)
}
</script>

<template>
  <main ref="page" class="h-full overflow-y-auto px-5 py-8 text-left text-gray-900 sm:px-12 sm:py-12 lg:px-24">
    <article v-if="writeup" class="w-full">
      <router-link to="/" class="font-mono text-sm underline underline-offset-4 hover:text-red-900">
        ← all writeups
      </router-link>
      <header class="writeup-header mt-8 pb-6">
        <h1 class="writeup-title break-words">
          {{ writeup.title }}
        </h1>
        <p class="mt-2 text-sm">{{ writeup.ctf }}</p>
        <p class="mt-1 text-sm opacity-40">{{ displayDate(writeup.datePosted) }}</p>
        <div class="writeup-header-rule mt-6" aria-hidden="true"></div>
      </header>

      <div class="writeup-layout mt-8">
        <div class="min-w-0">
          <section class="challenge-card" aria-label="Challenge details">
            <div class="challenge-card-heading">
              <h2>Challenge details</h2>
              <span>team: {{ writeup.team }}</span>
            </div>
            <p>{{ writeup.description }}</p>
            <div class="challenge-card-meta">
              <span v-for="cat in writeup.cats" :key="cat" class="challenge-cat">{{ cat }}</span>
              <span class="challenge-stats">{{ writeup.numSolves }} solves · {{ writeup.numPoints }} points</span>
              <a
                v-for="attachment in writeup.attachments"
                :key="attachment.name"
                :href="attachment.url"
                class="challenge-attachment"
              >
                {{ attachment.name }} ↓
              </a>
            </div>
          </section>

          <div class="writeup-markdown mt-5 pb-12" @click="onMarkdownClick" v-html="content" />
        </div>

        <aside v-if="sections.length" class="writeup-sections" aria-label="Sections">
          <nav class="writeup-sections-inner">
            <h2>Sections</h2>
            <a v-for="section in sections" :key="section.id" :href="'#' + section.id">
              {{ section.label }}
            </a>
          </nav>
        </aside>
      </div>

      <footer class="writeup-footer">
        <div class="writeup-header-rule" aria-hidden="true"></div>
        <nav class="writeup-footer-nav" aria-label="Writeup navigation">
          <router-link to="/">&lt; Back to all Writeups</router-link>
          <button type="button" @click="openRandomWriteup">Random</button>
          <router-link v-if="suggestion" class="writeup-footer-suggestion" :to="`/writeups/${slugify(suggestion.title)}`">
            {{ suggestion.title }} &rarr;
          </router-link>
        </nav>
      </footer>
    </article>

    <p v-else>writeup not found</p>
  </main>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=Fira+Code:wght@400..700&display=swap');

.writeup-header {
  font-family: 'Fira Code', ui-monospace, SFMono-Regular, Consolas, monospace;
}
.writeup-title {
  font-size: clamp(1.8rem, 4vw, 2.5rem);
  font-weight: 700;
  line-height: 1.2;
  text-transform: uppercase;
}
.writeup-header-rule {
  height: 2px;
  background-image: linear-gradient(to right, #1e1e1e 33%, transparent 0%);
  background-size: 12px 2px;
  opacity: .4;
}

.writeup-footer {
  margin-top: 1.5rem;
  padding-bottom: 1.5rem;
  font-family: 'Fira Code', ui-monospace, SFMono-Regular, Consolas, monospace;
}
.writeup-footer-nav {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: start;
  gap: 1rem;
  margin-top: 1.5rem;
  font-size: .85rem;
}
.writeup-footer-nav :is(a, button) {
  color: #1e1e1e;
  font: inherit;
  text-decoration: underline;
  text-underline-offset: .25em;
  transition: color 150ms ease;
}
.writeup-footer-nav button { justify-self: center; cursor: pointer; }
.writeup-footer-nav :is(a, button):hover { color: #9f425e; }
.writeup-footer-nav :is(a, button):focus-visible { outline: 2px solid #9f425e; outline-offset: 4px; }
.writeup-footer-suggestion { text-align: right; overflow-wrap: anywhere; }

.writeup-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 11rem;
  gap: 3.5rem;
  align-items: start;
}

.challenge-card,
.writeup-markdown,
.writeup-sections {
  font-family: 'Fira Code', ui-monospace, SFMono-Regular, Consolas, monospace;
}

.challenge-card {
  border-radius: .5rem;
  background: #1e1e1e;
  color: #f7eded;
  padding: 1rem 1.5rem 1.5rem;
}
.challenge-card-heading {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
}
.challenge-card h2 {
  font-size: 1rem;
  font-weight: 700;
}
.challenge-card-heading span {
  color: #bbb1b3;
  font-size: .75rem;
  white-space: nowrap;
}
.challenge-card p {
  margin-top: .75rem;
  color: #c6bfc0;
  font-size: .88rem;
  line-height: 1.6;
  white-space: pre-line;
}
.challenge-card-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: .55rem;
  margin-top: 1.25rem;
  font-size: .75rem;
}
.challenge-cat,
.challenge-attachment {
  border-radius: 999px;
  background: #f7eded;
  color: #1e1e1e;
  padding: .35rem .8rem;
  text-decoration: none;
}
.challenge-attachment:hover { background: #be8b8c; }
.challenge-stats {
  border: 1px solid #696061;
  border-radius: 999px;
  padding: .35rem .8rem;
}

.writeup-sections-inner {
  position: sticky;
  top: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
  font-size: .82rem;
  line-height: 1.5;
}
.writeup-sections h2 {
  margin-bottom: .5rem;
  color: #685458;
}
.writeup-sections a {
  overflow-wrap: anywhere;
  text-decoration: none;
  transition: color 150ms ease;
}
.writeup-sections a:hover { color: #fff; }

.writeup-markdown {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  color: #1e1e1e;
  font-size: .9rem;
  line-height: 1.7;
  overflow-wrap: anywhere;
}
.writeup-markdown :is(h1, h2, h3, h4) {
  margin-top: .75rem;
  font-size: 1.2rem;
  font-weight: 700;
  line-height: 1.35;
  text-transform: uppercase;
  scroll-margin-top: 1.5rem;
}
.writeup-markdown > :first-child { margin-top: 0; }
.writeup-markdown :is(ul, ol) { padding-left: 1.5rem; }
.writeup-markdown ul { list-style: disc; }
.writeup-markdown ol { list-style: decimal; }
.writeup-markdown li { margin: .35rem 0; }
.writeup-markdown li::marker { color: #1e1e1e; }
.writeup-markdown a {
  text-decoration: underline;
  text-underline-offset: .2em;
  transition: color 150ms ease;
}
.writeup-markdown a:hover { color: #fff; }
.writeup-markdown code:not(.hljs) {
  border-radius: .25rem;
  background: #0000001a;
  padding: .1em .3em;
  font-size: .95em;
}
.writeup-markdown blockquote {
  border: 2px solid #1e1e1e;
  border-radius: .5rem;
  padding: 1rem 1.5rem;
}
.writeup-markdown :is(img, video) {
  display: block;
  max-width: 100%;
  height: auto;
  margin: .75rem auto;
  border-radius: .5rem;
}
.writeup-markdown img { max-width: min(100%, 48rem); }
.writeup-markdown .katex-display {
  max-width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
}
.writeup-markdown details {
  border: 1px dashed #72585c;
  border-radius: .5rem;
  padding: .75rem 1rem;
}
.writeup-markdown summary { cursor: pointer; }
.writeup-markdown summary:empty::after { content: 'show source'; }
.writeup-markdown details[open] summary:empty::after { content: 'hide source'; }
.writeup-markdown details[open] summary { margin-bottom: 1rem; }
.writeup-markdown table {
  display: block;
  max-width: 100%;
  overflow-x: auto;
  border-collapse: collapse;
}
.writeup-markdown :is(th, td) {
  border-bottom: 1px solid #72585c;
  padding: .4rem .8rem;
  text-align: left;
}

.writeup-markdown .code-block {
  position: relative;
  min-width: 0;
  margin: .25rem 0;
}
.writeup-markdown .code-block pre {
  margin: 0;
  overflow: hidden;
  border-radius: .5rem;
  background: #303030;
}
.writeup-markdown .code-block pre code.hljs {
  display: block;
  overflow-x: auto;
  background: transparent;
  color: #f0f0f0;
  padding: 3.25rem 1rem 1rem;
  font-size: .9rem;
  line-height: 1.55;
  overflow-wrap: normal;
  white-space: pre;
}
.writeup-markdown .code-block.is-wrapped code.hljs {
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}
.writeup-markdown .code-block code::-webkit-scrollbar { height: 4px; }
.writeup-markdown .code-block code::-webkit-scrollbar-thumb { background: #f0f0f0; }
.writeup-markdown .code-toolbar {
  position: absolute;
  z-index: 1;
  top: .75rem;
  right: .75rem;
  display: flex;
  gap: .4rem;
}
.writeup-markdown .code-toolbar button {
  border: 1px solid #747474;
  border-radius: .25rem;
  background: #303030;
  color: #f0f0f0;
  padding: .2rem .45rem;
  font-size: .7rem;
  cursor: pointer;
}
.writeup-markdown .code-toolbar button:hover,
.writeup-markdown .code-toolbar button:focus-visible {
  background: #505050;
}

@media (max-width: 1100px) {
  .writeup-layout { grid-template-columns: minmax(0, 1fr); }
  .writeup-sections { display: none; }
}
@media (max-width: 500px) {
  .challenge-card-heading { flex-wrap: wrap; }
}
</style>
