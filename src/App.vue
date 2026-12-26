<template>
  <div
    class="min-h-screen bg-background flex flex-col items-center justify-start pt-16 text-center"
  >
    <div class="absolute left-10 right-10 top-10 bottom-10 border-4 border-gray-900">
      <a
        href="https://fasnon.github.io/"
        class="absolute right-6 top-6 z-10 underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        Back to main site
      </a>
      <router-view />
    </div>
  </div>
</template>

<script>
export default {
  name: 'App',
}
</script>
