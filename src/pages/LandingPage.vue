<script setup>
import { computed, ref } from 'vue'
import Table from '@/components/Table.vue'
import Filters from '@/components/Filters.vue'
import { writeups } from '@/data/writeups'

const activeFilters = ref({ chronological: 0, cats: [], team: null, ctf: null })

const displayedWriteups = computed(() => {
  const { chronological, cats, team, ctf } = activeFilters.value
  const matches = writeups.filter(writeup =>
    (cats.length === 0 || cats.some(category => writeup.cats.includes(category))) &&
    (!team || writeup.team === team) &&
    (!ctf || writeup.ctf === ctf)
  )

  if (chronological === 0) return matches
  return [...matches].sort((a, b) =>
    chronological === 1
      ? b.datePosted.localeCompare(a.datePosted)
      : a.datePosted.localeCompare(b.datePosted)
  )
})
</script>

<template>
  <main class="writeups-page">
    <h1>WRITEUPS</h1>
    <p>here you can find some of my writeups</p>
    <div class="writeups-layout">
      <Filters :writeups="writeups" @change="activeFilters = $event" />
      <Table :writeups="displayedWriteups" />
    </div>
  </main>
</template>

<style scoped>
.writeups-page {
  height: 100%;
  overflow-y: auto;
  padding: 5rem;
  color: #1e1e1e;
  text-align: left;
  font-family: 'Fira Code', ui-monospace, SFMono-Regular, Consolas, monospace;
}
.writeups-page h1 {
  margin-bottom: 1.75rem;
  font-size: clamp(2rem, 4vw, 3rem);
  font-weight: 700;
}
.writeups-layout {
  display: grid;
  grid-template-columns: minmax(14rem, 17rem) minmax(0, 1fr);
  align-items: start;
  gap: clamp(2rem, 5vw, 5rem);
  margin-top: 3.5rem;
}
@media (max-width: 900px) {
  .writeups-page { padding: 4rem 2rem; }
  .writeups-layout { grid-template-columns: minmax(0, 1fr); gap: 2rem; }
}
@media (max-width: 500px) {
  .writeups-page { padding: 4rem 1rem 2rem; }
}
</style>
