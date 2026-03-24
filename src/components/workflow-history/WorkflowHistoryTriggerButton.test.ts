import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { createI18n } from 'vue-i18n'
import { afterEach, describe, expect, it, vi } from 'vitest'

import WorkflowHistoryTriggerButton from './WorkflowHistoryTriggerButton.vue'

vi.mock('@/components/workflow-history/WorkflowHistoryDrawer.vue', () => ({
  default: {
    name: 'WorkflowHistoryDrawer',
    props: {
      modelValue: {
        type: Boolean,
        default: false
      }
    },
    template:
      '<div data-testid="workflow-history-drawer" :data-open="String(modelValue)" />'
  }
}))

const i18n = createI18n({
  legacy: false,
  locale: 'en',
  messages: {
    en: {
      workflowHistory: {
        tooltip: 'View generation history'
      }
    }
  }
})

function createWrapper() {
  return mount(WorkflowHistoryTriggerButton, {
    attachTo: document.body,
    global: {
      directives: {
        tooltip: () => {}
      },
      plugins: [i18n]
    }
  })
}

describe('WorkflowHistoryTriggerButton', () => {
  afterEach(() => {
    document.body.innerHTML = ''
    vi.clearAllMocks()
  })

  it('opens workflow history drawer when clicked', async () => {
    const wrapper = createWrapper()

    expect(
      document
        .querySelector('[data-testid="workflow-history-drawer"]')
        ?.getAttribute('data-open')
    ).toBe('false')

    await wrapper
      .get('[data-testid="workflow-history-trigger"]')
      .trigger('click')
    await nextTick()

    expect(
      document
        .querySelector('[data-testid="workflow-history-drawer"]')
        ?.getAttribute('data-open')
    ).toBe('true')

    wrapper.unmount()
  })
})
