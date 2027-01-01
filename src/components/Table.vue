<template>
  <div class="overflow-x-auto">
    <table class="min-w-full rounded-lg">
      <thead class="text-gray-500">
        <tr>
          <th class="px-6 py-3 text-left font-normal">title</th>
          <th class="px-6 py-3 text-left font-normal">cats</th>
          <th class="px-6 py-3 text-left font-normal">ctf</th>
          <th class="px-6 py-3 text-center font-normal">date</th>
        </tr>
      </thead>
      <tbody class="divide-y-2 divide-gray-500 divide-dashed">
        <tr v-if="writeups.length === 0">
          <td colspan="4" class="px-6 py-8 text-left" role="status">
            No writeups match these filters.
          </td>
        </tr>
        <tr
          v-for="writeup in writeups"
          :key="`${writeup.ctf}:${writeup.title}`"
          class="hover:bg-black hover:text-red-900 transition-all duration-[200ms]"
          @click="$router.push(`/writeups/${slugify(writeup.title)}`)"
        >
        
          <td class="px-6 py-3 font-medium">{{ writeup.title }} 
            <Icon
              v-if="writeup.awards"
              name="star"
              bg="bg-none"
              border="border-0"
              :size=24
              :title=writeup.awards
            />
          </td>
          
          <td class="px-6 py-3">
          <div class="flex gap-2">
            <Icon
              v-for="cat in writeup.cats"
              :key="cat"
              :name="cat"
            />
          </div>
        </td>



          <td class="px-6 py-3">{{ writeup.ctf }}</td>
          <td class="px-6 py-3">{{ writeup.datePosted }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import type { WriteUpInfo } from '@/types/writeup'
import {slugify} from '@/utils'
import Icon from '@/components/Icon.vue'

defineProps<{ writeups: WriteUpInfo[] }>()
</script>
