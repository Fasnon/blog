<script setup lang="ts">
import { useRoute } from 'vue-router'
import { writeups } from '@/data/writeups'

const route = useRoute()
const writeup = writeups.find(
  w => w.title.toLowerCase().replace(/\s+/g, '-') === route.params.slug
)
</script>

<template>
  <div class="p-24">
    <div v-if="writeup">
      <h1 class="text-4xl font-bold">{{ writeup.title }}</h1>
      <p class="text-gray-500 mt-2">{{ writeup.ctf }} · {{ writeup.datePosted }}</p>
      <p class="mt-6">{{ writeup.description }}</p>
    </div>

    <div v-else class="text-red-500">
      writeup not found
    </div>
  </div>
</template>
