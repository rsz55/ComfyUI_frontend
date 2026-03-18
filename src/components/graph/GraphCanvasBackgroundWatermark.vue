<template>
  <div
    aria-hidden="true"
    data-testid="graph-canvas-background-watermark"
    class="pointer-events-none absolute -inset-24 opacity-5"
    :style="backgroundStyle"
  />
</template>

<script setup lang="ts">
import bgWatermarkSrc from '@/assets/branding/bg.png'

const backgroundStyle = {
  backgroundImage: `url(${bgWatermarkSrc})`,
  backgroundPosition: '-2.5rem 0',
  backgroundRepeat: 'space',
  backgroundSize: '8rem auto',
  transform: 'rotate(12deg) translateX(-2rem)',
  transformOrigin: 'center'
}
</script>
