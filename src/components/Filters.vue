<script setup>
import { computed, reactive, ref } from 'vue'

const props = defineProps({ writeups: { type: Array, required: true } })
const emit = defineEmits(['change'])
const categories = ['crypto', 'pwn', 'forens', 'misc', 'web', 'rev']
const baseUrl = import.meta.env.BASE_URL
const openSection = ref(null)
const filters = reactive({ chronological: 0, cats: [], team: null, ctf: null })
const teams = computed(() => [...new Set(props.writeups.map(writeup => writeup.team))].sort())
const competitions = computed(() => [...new Set(props.writeups.map(writeup => writeup.ctf))].sort())

function teamLabel(team) {
  return team === 'TOP PROGRAMMER 2005 DATABASE MAESTRO' ? 'TP2DM' : team
}

function competitionLabel(competition) {
  return competition.replace(/\b20(\d{2})\b/g, '$1').replace(/\s+Quals$/, '')
}

function emitChange() {
  emit('change', { ...filters, cats: [...filters.cats] })
}

function cycleChronological() {
  filters.chronological = (filters.chronological + 1) % 3
  emitChange()
}

function showSection(section) {
  if (!window.matchMedia('(hover: hover)').matches) return
  openSection.value = section
}

function selectSection(section) {
  openSection.value = window.matchMedia('(hover: hover)').matches
    ? section
    : openSection.value === section ? null : section
}

function leaveSection(section, event) {
  if (!window.matchMedia('(hover: hover)').matches) return
  if (
    event.currentTarget.contains(document.activeElement) &&
    document.activeElement instanceof HTMLSelectElement
  ) return
  if (openSection.value === section) openSection.value = null
}

function closeSectionOnBlur(section, event) {
  if (!event.currentTarget.contains(event.relatedTarget) && openSection.value === section) {
    openSection.value = null
  }
}

function toggleCategory(category) {
  filters.cats = filters.cats.includes(category)
    ? filters.cats.filter(item => item !== category)
    : [...filters.cats, category]
  emitChange()
}

function clearCategories() {
  filters.cats = []
  emitChange()
}

function changeTeam(event) {
  filters.team = event.target.value || null
  emitChange()
}

function clearTeam() {
  filters.team = null
  emitChange()
}

function changeCompetition(event) {
  filters.ctf = event.target.value || null
  emitChange()
}

function clearCompetition() {
  filters.ctf = null
  emitChange()
}
</script>

<template>
  <aside class="writeup-filters" aria-label="Filter writeups">
    <button
      type="button"
      class="mt-6 flex w-full items-center justify-between gap-3 rounded-3xl px-4 py-3 text-left transition-[background-color,color,transform] duration-200 ease-out hover:bg-black hover:text-red-900 active:scale-[0.98] active:bg-black active:text-red-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900 motion-reduce:transition-none"
      :class="{ 'bg-black/10': filters.chronological !== 0 }"
      :aria-label="filters.chronological === 0 ? 'Sort chronologically' : filters.chronological === 1 ? 'Newest first. Click for oldest first' : 'Oldest first. Click to clear sorting'"
      @click="cycleChronological"
    >
      <span>chronological</span>
      <span
        aria-hidden="true"
        class="inline-flex h-7 w-7 shrink-0 items-center justify-center text-2xl leading-none transition-opacity duration-200 motion-reduce:transition-none"
        :class="filters.chronological === 0 ? 'opacity-0' : 'opacity-100'"
      >
        <span class="relative -top-px">{{ filters.chronological === 2 ? '↑' : '↓' }}</span>
      </span>
    </button>

    <section
      class="filter-section"
      :class="{ 'is-open': openSection === 'categorical' }"
      @mouseenter="showSection('categorical')"
      @mouseleave="leaveSection('categorical', $event)"
      @focusin="showSection('categorical')"
      @focusout="closeSectionOnBlur('categorical', $event)"
    >
      <div class="filter-heading-row">
        <button type="button" class="filter-heading" :aria-expanded="openSection === 'categorical'" @click="selectSection('categorical')">
          categorical
        </button>
        <button v-if="filters.cats.length && openSection === 'categorical'" type="button" class="clear-button" aria-label="Clear category filter" @click="clearCategories">×</button>
      </div>
      <div class="filter-body" :aria-hidden="openSection !== 'categorical'">
        <div class="filter-body-inner">
          <div class="category-options">
            <button
              v-for="category in categories"
              :key="category"
              type="button"
              class="category-chip"
              :class="{ 'is-selected': filters.cats.includes(category) }"
              :aria-pressed="filters.cats.includes(category)"
              @click="toggleCategory(category)"
            >
              <img :src="baseUrl + 'icons/' + category + '.svg'" alt="" />
              {{ category }}
            </button>
          </div>
        </div>
      </div>
      <div v-if="filters.cats.length" class="category-summary" :aria-hidden="openSection === 'categorical'">
        <div class="category-summary-inner">
          <div class="category-grid">
            <span
              v-for="category in categories"
              :key="category"
              class="category-grid-cell"
              :class="{ 'is-selected': filters.cats.includes(category) }"
              role="img"
              :aria-label="`${category}${filters.cats.includes(category) ? ' selected' : ''}`"
              :title="category"
            >
              <img :src="baseUrl + 'icons/' + category + '.svg'" alt="" />
            </span>
          </div>
        </div>
      </div>
    </section>

    <section
      class="filter-section"
      :class="{ 'is-open': openSection === 'authorship' }"
      @mouseenter="showSection('authorship')"
      @mouseleave="leaveSection('authorship', $event)"
      @focusin="showSection('authorship')"
      @focusout="closeSectionOnBlur('authorship', $event)"
    >
      <div class="filter-heading-row">
        <button type="button" class="filter-heading" :aria-expanded="openSection === 'authorship'" @click="selectSection('authorship')">
          team membership
        </button>
        <button v-if="filters.team && openSection === 'authorship'" type="button" class="clear-button" aria-label="Clear team membership filter" @click="clearTeam">×</button>
      </div>
      <div class="filter-body" :aria-hidden="openSection !== 'authorship'">
        <div class="filter-body-inner">
          <div class="select-wrap">
            <select aria-label="Filter by team membership" :value="filters.team ?? ''" @change="changeTeam">
              <option value="">all teams</option>
              <option v-for="team in teams" :key="team" :value="team">{{ teamLabel(team) }}</option>
            </select>
            <span aria-hidden="true">⌄</span>
          </div>
        </div>
      </div>
      <p v-if="filters.team && openSection !== 'authorship'" class="filter-summary">- {{ teamLabel(filters.team) }}</p>
    </section>

    <section
      class="filter-section"
      :class="{ 'is-open': openSection === 'competition' }"
      @mouseenter="showSection('competition')"
      @mouseleave="leaveSection('competition', $event)"
      @focusin="showSection('competition')"
      @focusout="closeSectionOnBlur('competition', $event)"
    >
      <div class="filter-heading-row">
        <button type="button" class="filter-heading" :aria-expanded="openSection === 'competition'" @click="selectSection('competition')">
          competition
        </button>
        <button v-if="filters.ctf && openSection === 'competition'" type="button" class="clear-button" aria-label="Clear competition filter" @click="clearCompetition">×</button>
      </div>
      <div class="filter-body" :aria-hidden="openSection !== 'competition'">
        <div class="filter-body-inner">
          <div class="select-wrap">
            <select aria-label="Filter by competition" :title="filters.ctf || 'Select competition'" :value="filters.ctf ?? ''" @change="changeCompetition">
              <option value="">all competitions</option>
              <option v-for="competition in competitions" :key="competition" :value="competition" :aria-label="competition">{{ competitionLabel(competition) }}</option>
            </select>
            <span aria-hidden="true">⌄</span>
          </div>
        </div>
      </div>
      <p v-if="filters.ctf && openSection !== 'competition'" class="filter-summary" :title="filters.ctf">- {{ competitionLabel(filters.ctf) }}</p>
    </section>
  </aside>
</template>

<style scoped>
.writeup-filters { display: flex; flex-direction: column; gap: 1.1rem; min-width: 0; }
.filter-heading { color: #1e1e1e; font-weight: 400; text-align: left; transition: color .2s ease; }
.filter-section { min-width: 0; padding: .65rem 1rem; border-radius: 2rem; transition: background-color .2s ease, padding .28s ease; }
.filter-section.is-open { padding: 1.1rem 1rem 1.25rem; background: #000; }
.filter-heading-row { display: flex; align-items: center; justify-content: space-between; gap: .5rem; }
.filter-heading { flex: 1; min-width: 0; font-size: 1rem; }
.filter-section.is-open .filter-heading, .filter-section.is-open .clear-button { color: var(--color-red-900, #82181a); }
.clear-button { color: #9f425e; font-size: 2rem; line-height: 1; transition: color .2s ease; }
.filter-body { display: grid; grid-template-rows: 0fr; opacity: 0; transform: translateY(-.35rem); visibility: hidden; pointer-events: none; transition: grid-template-rows .28s ease, opacity .2s ease, transform .28s ease, visibility 0s linear .28s; }
.filter-body-inner { min-height: 0; overflow: hidden; }
.filter-section.is-open .filter-body { grid-template-rows: 1fr; opacity: 1; transform: translateY(0); visibility: visible; pointer-events: auto; transition: grid-template-rows .28s ease, opacity .2s ease, transform .28s ease, visibility 0s; }
.category-options { display: flex; flex-wrap: wrap; gap: .55rem; margin-top: 1rem; }
.category-chip { display: inline-flex; align-items: center; gap: .4rem; min-height: 2.1rem; padding: .3rem .6rem; border-radius: 999px; background: #dab9ba; color: #1e1e1e; font-size: .86rem; font-weight: 600; }
.category-chip.is-selected { background: #a84668; }
.category-chip:hover, .category-chip:focus-visible { box-shadow: 0 0 0 2px #f3d4d5; }
.category-chip img { width: 1.1rem; height: 1.1rem; object-fit: contain; filter: brightness(0); }
.category-summary { display: grid; grid-template-rows: 1fr; opacity: 1; transition: grid-template-rows .28s ease, opacity .2s ease, visibility 0s; }
.category-summary-inner { min-height: 0; overflow: hidden; }
.filter-section.is-open .category-summary { grid-template-rows: 0fr; opacity: 0; visibility: hidden; pointer-events: none; transition: grid-template-rows .28s ease, opacity .2s ease, visibility 0s linear .28s; }
.category-grid { display: grid; grid-template-columns: repeat(3, 2.6rem); gap: .25rem; margin-top: .4rem; }
.category-grid-cell { display: grid; place-items: center; width: 2.6rem; height: 2.6rem; border: 2px solid #1e1e1e; border-radius: .55rem; background: #dab9ba; }
.category-grid-cell.is-selected { background: #1e1e1e; }
.category-grid-cell img { width: 1.5rem; height: 1.5rem; object-fit: contain; filter: brightness(0); }
.category-grid-cell.is-selected img { filter: none; }
.filter-summary { margin: .4rem 0 0 1rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: .9rem; }
.select-wrap { position: relative; margin-top: .9rem; }
.select-wrap select { width: 100%; min-width: 0; appearance: none; padding: .5rem 2rem .5rem .9rem; border: 0; border-radius: 999px; background: #dab9ba; color: #1e1e1e; font: inherit; font-size: .88rem; text-overflow: ellipsis; white-space: nowrap; cursor: pointer; }
.select-wrap span { position: absolute; right: .8rem; top: 50%; transform: translateY(-58%); pointer-events: none; color: #1e1e1e; font-size: 1.4rem; }
.filter-heading:focus-visible, .clear-button:focus-visible, .category-chip:focus-visible, .select-wrap select:focus-visible { outline: 2px solid #9f425e; outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) {
  .filter-heading, .filter-section, .clear-button, .filter-body, .category-summary { transition: none; }
}
</style>
