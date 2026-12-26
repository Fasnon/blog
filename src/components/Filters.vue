<template>
  <div class="flex flex-col mx-[-1rem]">
    <button
      type="button"
      class="mt-6 flex w-full items-center justify-between gap-3 rounded-3xl px-4 py-3 text-left transition-[background-color,color,transform] duration-200 ease-out hover:bg-black hover:text-red-900 active:scale-[0.98] active:bg-black active:text-red-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-900 motion-reduce:transition-none"
      :class="{ 'bg-black/10': state !== 0 }"
      :aria-label="state === 0 ? 'Sort chronologically' : state === 1 ? 'Newest first. Click for oldest first' : 'Oldest first. Click to clear sorting'"
      @click="cycleState"
    >
      <span>chronological</span>
      <span
        aria-hidden="true"
        class="inline-flex h-7 w-7 shrink-0 items-center justify-center text-2xl leading-none transition-opacity duration-200 motion-reduce:transition-none"
        :class="state === 0 ? 'opacity-0' : 'opacity-100'"
      >
        <span class="relative -top-px">{{ state === 2 ? '↑' : '↓' }}</span>
      </span>
    </button>

    <div
      class="overflow-x-auto mt-6 hover:bg-black hover:text-red-900 transition-all duration-[200ms] px-4 py-3 rounded-xl"
    >
      categorical
    </div>

    <div
      class="overflow-x-auto mt-6 hover:bg-black hover:text-red-900 transition-all duration-[200ms] px-4 py-3 rounded-xl"
    >
      team membership
    </div>

    <div
      class="overflow-x-auto mt-6 hover:bg-black hover:text-red-900 transition-all duration-[200ms] px-4 py-3 rounded-xl"
    >
      competition
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const state = ref(0)
const emit = defineEmits(['chronological-change'])

function cycleState() {
  state.value = (state.value + 1) % 3
  emit('chronological-change', state.value)
}
</script>
