<template>
  <div
    aria-hidden="true"
    data-testid="graph-canvas-background-watermark"
    class="pointer-events-none absolute inset-0 opacity-5"
    :style="backgroundStyle"
  />
</template>

<script setup lang="ts">
import bgWatermarkSrc from '@/assets/branding/bg.png'

const backgroundStyle = {
  backgroundImage: `url(${bgWatermarkSrc})`,
  backgroundPosition: '0 0',
  backgroundRepeat: 'space',
  backgroundSize: '8rem auto'
}
</script>
