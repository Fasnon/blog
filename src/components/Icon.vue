<template>
  <div
    class="inline-flex items-center justify-center rounded-3xl"
    :class="[bg ?? 'bg-gray-800', border ?? 'border-[#9F425E] border-2']"
    :style="{
      width: sizePx(size),
      height: sizePx(size),
    }"
  >
    <img
      :src="`${baseUrl}icons/${name}.svg`"
      alt=""
      class="w-4 h-4"
      :class="color ?? 'text-white'"
    />
  </div>
</template>

<script setup lang="ts">
const baseUrl = import.meta.env.BASE_URL

defineProps<{
  name: string
  size?: number
  bg?: string
  border?: string
  color?: string
}>()

const sizePx = (s?: number) => `${s ?? 32}px`
</script>
