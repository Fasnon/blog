<template>
  <div class="flex flex-col min-h-full h-full bg-green items-start text-left p-24">
    <h1 class="text-4xl font-bold text-gray-900 pb-8">WRITEUPS</h1>
    <p>here you can find some of my writeups</p>
    <div class="flex flex-row min-w-full pt-8">
      <div class="flex-[1] mr-24">
        <Filters @chronological-change="chronologicalState = $event" />
      </div>
      <div class="flex-[5]">
        <Table :writeups="displayedWriteups" />
      </div>
    </div>
    <router-link to="/about" class="text-accent underline mt-6"> Go to About → </router-link>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import Table from '@/components/Table.vue'
import Filters from '../components/Filters.vue'
import { writeups } from '@/data/writeups'

const chronologicalState = ref(0)
const displayedWriteups = computed(() => {
  if (chronologicalState.value === 0) return writeups

  return [...writeups].sort((a, b) =>
    chronologicalState.value === 1
      ? b.datePosted.localeCompare(a.datePosted)
      : a.datePosted.localeCompare(b.datePosted),
  )
})
</script>
