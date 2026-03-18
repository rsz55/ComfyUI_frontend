import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import WorkflowHistoryDrawer from './WorkflowHistoryDrawer.vue'
import { workflowHistoryMockSeeds } from './workflowHistoryMockData'

const { loadGraphDataMock } = vi.hoisted(() => ({
  loadGraphDataMock: vi.fn().mockResolvedValue(undefined)
}))

const mountedWrappers: Array<{ unmount: () => void }> = []

vi.mock('vue-i18n', async (importOriginal) => {
  const actual = (await importOriginal()) as Record<string, unknown>

  return {
    ...actual,
    useI18n: () => ({
      t: (key: string, values?: Record<string, string | number>) => {
        switch (key) {
          case 'g.closeDialog':
            return 'Close dialog'
          case 'workflowHistory.actions.copyName':
            return 'Copy name'
          case 'workflowHistory.actions.downloadPreview':
            return 'Download preview'
          case 'workflowHistory.emptyState':
            return 'No workflow snapshots yet.'
          case 'workflowHistory.filters.allGenerations':
            return 'All types'
          case 'workflowHistory.filters.allSources':
            return 'All records'
          case 'workflowHistory.filters.allTime':
            return 'All time'
          case 'workflowHistory.filters.generationType':
            return 'Generation type'
          case 'workflowHistory.filters.history':
            return 'History'
          case 'workflowHistory.filters.image':
            return 'Image'
          case 'workflowHistory.filters.last30Days':
            return 'Last 30 days'
          case 'workflowHistory.filters.last7Days':
            return 'Last 7 days'
          case 'workflowHistory.filters.source':
            return 'Source'
          case 'workflowHistory.filters.time':
            return 'Time'
          case 'workflowHistory.filters.video':
            return 'Video'
          case 'workflowHistory.previewAlt':
            return `${values?.title ?? 'record'} preview`
          case 'workflowHistory.stats.links':
            return `${values?.count ?? 0} links`
          case 'workflowHistory.stats.nodes':
            return `${values?.count ?? 0} nodes`
          case 'workflowHistory.status.minted':
            return 'Minted'
          case 'workflowHistory.status.unminted':
            return 'Unminted'
          case 'workflowHistory.summaryFallback':
            return 'No workflow summary'
          case 'workflowHistory.title':
            return 'Generate History'
          default:
            return key
        }
      }
    })
  }
})

vi.mock('@/scripts/app', () => ({
  app: {
    loadGraphData: loadGraphDataMock
  }
}))

describe('WorkflowHistoryDrawer', () => {
  beforeEach(() => {
    loadGraphDataMock.mockClear()
    loadGraphDataMock.mockResolvedValue(undefined)
  })

  afterEach(() => {
    while (mountedWrappers.length > 0) {
      mountedWrappers.pop()?.unmount()
    }
    vi.clearAllMocks()
  })

  function createWrapper() {
    const wrapper = mount(WorkflowHistoryDrawer, {
      props: {
        modelValue: true
      }
    })

    mountedWrappers.push(wrapper)
    return wrapper
  }

  it('renders fixed mock records instead of loading the current canvas', () => {
    const wrapper = createWrapper()

    expect(loadGraphDataMock).not.toHaveBeenCalled()
    expect(wrapper.findAll('[data-testid="history-card"]')).toHaveLength(
      workflowHistoryMockSeeds.length
    )
    expect(wrapper.text()).toContain(workflowHistoryMockSeeds[0].title)
    expect(wrapper.text()).toContain(workflowHistoryMockSeeds[1].title)
    expect(wrapper.text()).toContain('Minted')
    expect(wrapper.text()).toContain('Unminted')
    expect(wrapper.text()).not.toContain('Current')
  })

  it('filters mock records by generation type and source', async () => {
    const wrapper = createWrapper()

    await wrapper.get('[data-testid="generation-filter"]').setValue('video')
    await nextTick()
    expect(wrapper.findAll('[data-testid="history-card"]')).toHaveLength(2)
    expect(wrapper.text()).toContain(workflowHistoryMockSeeds[1].title)
    expect(wrapper.text()).toContain(workflowHistoryMockSeeds[3].title)

    await wrapper.get('[data-testid="source-filter"]').setValue('history')
    await nextTick()
    expect(wrapper.findAll('[data-testid="history-card"]')).toHaveLength(2)
  })

  it('loads the clicked mock record into the center canvas', async () => {
    const wrapper = createWrapper()
    const targetRecord = workflowHistoryMockSeeds[1]

    await wrapper.findAll('[data-testid="history-card"]')[1].trigger('click')
    await flushAsync()

    expect(loadGraphDataMock).toHaveBeenCalledWith(
      expect.objectContaining({
        id: targetRecord.workflowData.id,
        nodes: expect.arrayContaining([
          expect.objectContaining({ type: 'CheckpointLoaderSimple' }),
          expect.objectContaining({ type: 'VHS_VideoCombine' })
        ])
      }),
      true,
      true,
      targetRecord.title
    )
  })
})

async function flushAsync() {
  await nextTick()
  await Promise.resolve()
  await nextTick()
}
