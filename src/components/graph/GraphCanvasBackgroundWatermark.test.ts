import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import GraphCanvasBackgroundWatermark from './GraphCanvasBackgroundWatermark.vue'

describe('GraphCanvasBackgroundWatermark', () => {
  it('renders a repeated decorative background image', () => {
    const wrapper = mount(GraphCanvasBackgroundWatermark)
    const overlay = wrapper.get(
      '[data-testid="graph-canvas-background-watermark"]'
    )

    expect(overlay.attributes('aria-hidden')).toBe('true')
    expect(overlay.attributes('style')).toContain('background-image:')
    expect(overlay.attributes('style')).toContain('background-size: 8rem auto')
    expect(overlay.attributes('style')).toContain(
      'transform: rotate(12deg) translateX(-2rem)'
    )
  })
})
