import { mount } from '@vue/test-utils'
import { nextTick, ref } from 'vue'
import { createI18n } from 'vue-i18n'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import WorkflowActionsDropdown from './WorkflowActionsDropdown.vue'

const mockData = vi.hoisted(() => ({
  execute: vi.fn(),
  linearMode: false,
  markAsSeen: vi.fn(),
  trackUiButtonClicked: vi.fn()
}))

vi.mock('reka-ui', () => {
  const Primitive = {
    name: 'Primitive',
    inheritAttrs: false,
    props: {
      disabled: {
        type: Boolean,
        default: false
      }
    },
    template: '<button v-bind="$attrs" :disabled="disabled"><slot /></button>'
  }

  const DropdownMenuRoot = {
    name: 'DropdownMenuRoot',
    template: '<div><slot /></div>'
  }

  const DropdownMenuTrigger = {
    name: 'DropdownMenuTrigger',
    template: '<div><slot /></div>'
  }

  const DropdownMenuPortal = {
    name: 'DropdownMenuPortal',
    template: '<div><slot /></div>'
  }

  const DropdownMenuContent = {
    name: 'DropdownMenuContent',
    template: '<div><slot /></div>'
  }

  return {
    Primitive,
    DropdownMenuRoot,
    DropdownMenuTrigger,
    DropdownMenuPortal,
    DropdownMenuContent
  }
})

vi.mock('@/composables/useNewMenuItemIndicator', () => ({
  useNewMenuItemIndicator: () => ({
    hasUnseenItems: false,
    markAsSeen: mockData.markAsSeen
  })
}))

vi.mock('@/composables/useWorkflowActionsMenu', () => ({
  useWorkflowActionsMenu: () => ({
    menuItems: ref([])
  })
}))

vi.mock('@/platform/telemetry', () => ({
  useTelemetry: () => ({
    trackUiButtonClicked: mockData.trackUiButtonClicked
  })
}))

vi.mock('@/renderer/core/canvas/canvasStore', () => ({
  useCanvasStore: () => ({
    linearMode: mockData.linearMode
  })
}))

vi.mock('@/stores/commandStore', () => ({
  useCommandStore: () => ({
    execute: mockData.execute
  })
}))

vi.mock('@/components/common/WorkflowActionsList.vue', () => ({
  default: {
    name: 'WorkflowActionsList',
    template: '<div data-testid="workflow-actions-list" />'
  }
}))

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
      breadcrumbsMenu: {
        app: 'App',
        enterAppMode: 'Enter app mode',
        enterNodeGraph: 'Enter node graph',
        graph: 'Graph',
        workflowActions: 'Workflow actions'
      },
      workflowHistory: {
        tooltip: 'View generation history'
      }
    }
  }
})

function createWrapper() {
  return mount(WorkflowActionsDropdown, {
    attachTo: document.body,
    props: {
      source: 'test-source'
    },
    global: {
      directives: {
        tooltip: () => {}
      },
      plugins: [i18n]
    }
  })
}

describe('WorkflowActionsDropdown', () => {
  beforeEach(() => {
    mockData.execute.mockReset()
    mockData.linearMode = false
    mockData.markAsSeen.mockReset()
    mockData.trackUiButtonClicked.mockReset()
  })

  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('opens workflow history from the trigger beside workflow actions', async () => {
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
