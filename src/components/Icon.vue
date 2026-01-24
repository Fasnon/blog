<template>
  <div
    class="inline-flex items-center justify-center rounded-3xl border-[#9F425E] border-2"
    :class="bg ?? 'bg-gray-800'"
    :style="{
      width: sizePx(size),
      height: sizePx(size),
    }"
  >
    <img
      :src="`/icons/${name}.svg`"
      alt=""
      class="w-4 h-4"
      :class="color ?? 'text-white'"
    />
  </div>
</template>

<script setup lang="ts">
defineProps<{
  name: string
  size?: number
  bg?: string
  color?: string
}>()

const sizePx = (s?: number) => `${s ?? 32}px`
</script>
