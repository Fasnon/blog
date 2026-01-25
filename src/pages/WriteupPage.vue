<script setup lang="ts">
import { useRoute } from 'vue-router'
import { writeups } from '@/data/writeups'
import MarkdownIt from 'markdown-it'
import { computed } from 'vue'

const route = useRoute()
const md = new MarkdownIt()
const writeup = writeups.find(
  w => w.title.toLowerCase().replace(/\s+/g, '-') === route.params.slug
)


const content = computed(() =>
  writeup ? md.render(writeup.sourceUrl) : ''
)
</script>

<template>
  
  <div class="p-24 h-full">
    <div v-if="writeup" class="flex flex-col h-full  overflow-y-auto items-start text-left ">
      <h1 class="text-4xl font-bold text-gray-900">{{ writeup.title }}</h1>
      <p class="text-gray-500 mt-2">
        {{ writeup.ctf }} · {{ writeup.datePosted }}
      </p>

      <div
        class="prose prose-invert mt-6 max-w-none "
        v-html="content"
      />
    </div>

    <div v-else class="text-red-500">
      writeup not found
    </div>
  </div>
</template>

