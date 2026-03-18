<template>
  <aside
    :class="
      cn(
        'pointer-events-auto fixed inset-y-0 top-0 right-0 z-1000 flex h-dvh w-full max-w-[500px] flex-col overflow-hidden border-l border-interface-stroke bg-comfy-menu-bg text-text-primary shadow-interface transition-all duration-200 ease-out md:rounded-l-xl',
        isVisible
          ? 'translate-x-0 opacity-100'
          : 'pointer-events-none translate-x-6 opacity-0'
      )
    "
    aria-labelledby="workflow-history-title"
    data-testid="workflow-history-drawer"
    role="dialog"
  >
    <header class="border-b border-interface-stroke px-4 pt-4 pb-3 md:px-5">
      <div class="flex items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <div
            class="flex size-9 items-center justify-center rounded-lg border border-interface-stroke bg-interface-panel-surface"
          >
            <i class="icon-[lucide--history] size-4 text-text-primary" />
          </div>
          <div class="min-w-0">
            <h2
              id="workflow-history-title"
              class="truncate text-lg font-semibold tracking-tight text-text-primary"
            >
              {{ t('workflowHistory.title') }}
            </h2>
          </div>
        </div>

        <button
          :aria-label="t('g.closeDialog')"
          class="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-interface-stroke bg-comfy-menu-bg text-text-secondary transition-colors hover:bg-interface-button-hover-surface hover:text-text-primary"
          data-testid="workflow-history-close"
          type="button"
          @click="closeDrawer"
        >
          <i class="icon-[lucide--x] size-4" />
        </button>
      </div>

      <div
        class="mt-3.5 flex flex-wrap items-center gap-1 rounded-xl bg-interface-panel-surface p-1"
      >
        <div class="relative min-w-24 flex-1 md:flex-none">
          <select
            v-model="selectedTimeFilter"
            :aria-label="t('workflowHistory.filters.time')"
            :class="filterSelectClass"
            data-testid="time-filter"
          >
            <option
              v-for="option in timeFilterOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </option>
          </select>
          <i
            class="pointer-events-none absolute top-1/2 right-3 icon-[lucide--chevron-down] size-3.5 -translate-y-1/2 text-text-secondary"
          />
        </div>

        <span class="hidden h-4 w-px bg-interface-stroke md:block" />

        <div class="relative min-w-24 flex-1 md:flex-none">
          <select
            v-model="selectedGenerationFilter"
            :aria-label="t('workflowHistory.filters.generationType')"
            :class="filterSelectClass"
            data-testid="generation-filter"
          >
            <option
              v-for="option in generationFilterOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </option>
          </select>
          <i
            class="pointer-events-none absolute top-1/2 right-3 icon-[lucide--chevron-down] size-3.5 -translate-y-1/2 text-text-secondary"
          />
        </div>

        <span class="hidden h-4 w-px bg-interface-stroke md:block" />

        <div class="relative min-w-24 flex-1 md:flex-none">
          <select
            v-model="selectedSourceFilter"
            :aria-label="t('workflowHistory.filters.source')"
            :class="filterSelectClass"
            data-testid="source-filter"
          >
            <option
              v-for="option in sourceFilterOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </option>
          </select>
          <i
            class="pointer-events-none absolute top-1/2 right-3 icon-[lucide--chevron-down] size-3.5 -translate-y-1/2 text-text-secondary"
          />
        </div>
      </div>
    </header>

    <div class="min-h-0 flex-1 overflow-y-auto px-4 pt-3 pb-4 md:px-5">
      <div
        v-if="filteredRecords.length === 0"
        class="flex h-full min-h-56 flex-col items-center justify-center gap-4 rounded-xl border border-interface-stroke bg-interface-panel-surface px-6 text-center"
      >
        <div
          class="flex size-12 items-center justify-center rounded-lg border border-interface-stroke bg-comfy-menu-bg"
        >
          <i class="icon-[lucide--history] size-5 text-text-secondary" />
        </div>
        <p class="max-w-xs text-sm/6 text-text-secondary">
          {{ t('workflowHistory.emptyState') }}
        </p>
      </div>

      <div v-else class="space-y-2.5">
        <article
          v-for="record in filteredRecords"
          :key="record.id"
          :class="
            cn(
              'grid cursor-pointer gap-2.5 rounded-xl border p-2.5 transition-colors md:grid-cols-[168px_minmax(0,1fr)] md:p-3',
              selectedRecordId === record.id
                ? 'border-interface-stroke bg-interface-panel-selected-surface shadow-interface'
                : 'border-interface-stroke bg-interface-panel-surface hover:bg-interface-panel-hover-surface'
            )
          "
          data-testid="history-card"
          role="button"
          tabindex="0"
          @click="showRecordOnCanvas(record)"
          @keydown.enter.prevent="showRecordOnCanvas(record)"
          @keydown.space.prevent="showRecordOnCanvas(record)"
        >
          <div class="overflow-hidden rounded-lg bg-input-surface">
            <img
              :alt="t('workflowHistory.previewAlt', { title: record.title })"
              class="aspect-16/10 size-full object-cover"
              :src="record.previewSrc"
            />
          </div>

          <div class="flex min-h-[148px] flex-col">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div class="min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <h3
                    class="truncate text-[15px] font-semibold tracking-tight text-text-primary"
                    data-testid="history-title"
                  >
                    {{ record.title }}
                  </h3>
                  <span
                    class="rounded-full border border-interface-stroke bg-comfy-menu-bg px-2.5 py-1 text-[10px] font-medium text-text-secondary"
                  >
                    {{ getSourceLabel(record.source) }}
                  </span>
                </div>
                <p class="mt-1 text-[11px] text-text-secondary">
                  {{ formatDate(record.createdAt) }}
                </p>
              </div>

              <div class="flex flex-wrap items-center gap-1.5">
                <span
                  class="rounded-full border border-interface-stroke bg-comfy-menu-bg px-2.5 py-1 text-[10px] font-medium text-text-secondary"
                >
                  {{ getGenerationLabel(record.generationType) }}
                </span>
                <span
                  class="rounded-full border border-interface-stroke bg-comfy-menu-bg px-2.5 py-1 text-[10px] font-medium text-text-secondary"
                >
                  {{
                    t('workflowHistory.stats.nodes', {
                      count: record.nodeCount
                    })
                  }}
                </span>
                <span
                  class="rounded-full border border-interface-stroke bg-comfy-menu-bg px-2.5 py-1 text-[10px] font-medium text-text-secondary"
                >
                  {{
                    t('workflowHistory.stats.links', {
                      count: record.linkCount
                    })
                  }}
                </span>
              </div>
            </div>

            <p class="mt-2.5 text-[13px]/5 text-text-secondary">
              {{ record.summary }}
            </p>

            <div class="mt-auto flex flex-wrap gap-1.5 pt-3">
              <div
                :class="
                  cn(
                    'inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border px-3.5 text-xs font-semibold',
                    record.isMinted
                      ? 'border-interface-stroke bg-interface-panel-selected-surface text-text-primary'
                      : 'border-interface-stroke bg-comfy-menu-bg text-text-secondary'
                  )
                "
                data-testid="mint-status"
              >
                <i
                  :class="
                    cn(
                      'size-3.5',
                      record.isMinted
                        ? 'icon-[lucide--badge-check]'
                        : 'icon-[lucide--badge]'
                    )
                  "
                />
                <span>{{ getMintStatusLabel(record.isMinted) }}</span>
              </div>

              <button
                :aria-label="t('workflowHistory.actions.copyName')"
                :class="iconButtonClass"
                type="button"
                @click.stop="copyTitle(record)"
              >
                <i class="icon-[lucide--copy] size-4" />
              </button>

              <button
                :aria-label="t('workflowHistory.actions.downloadPreview')"
                :class="iconButtonClass"
                type="button"
                @click.stop="downloadPreview(record)"
              >
                <i class="icon-[lucide--download] size-4" />
              </button>
            </div>
          </div>
        </article>
      </div>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { useEventListener } from '@vueuse/core'
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import type { ComfyWorkflowJSON } from '@/platform/workflow/validation/schemas/workflowSchema'
import { app } from '@/scripts/app'
import { cn } from '@/utils/tailwindUtil'

import type {
  MockGenerationType,
  WorkflowHistoryMockSeed
} from './workflowHistoryMockData'
import { workflowHistoryMockSeeds } from './workflowHistoryMockData'

defineOptions({
  name: 'WorkflowHistoryDrawer'
})

type TimeFilter = 'all' | 'last7' | 'last30'
type GenerationFilter = 'all' | MockGenerationType
type SourceFilter = 'all' | 'history'

interface FilterOption<T extends string> {
  label: string
  value: T
}

interface WorkflowHistoryRecord {
  createdAt: Date
  generationType: MockGenerationType
  id: string
  isMinted: boolean
  linkCount: number
  nodeCount: number
  previewSrc: string
  source: Exclude<SourceFilter, 'all'>
  summary: string
  title: string
  workflowData: ComfyWorkflowJSON
}

type WorkflowNode = ComfyWorkflowJSON['nodes'][number]

const isVisible = defineModel<boolean>({ required: true })

const emit = defineEmits<{
  close: []
}>()

const { t } = useI18n()

const filterSelectClass =
  'h-8 w-full appearance-none rounded-lg bg-transparent px-3.5 pr-8 text-[11px] font-semibold text-text-secondary outline-none transition-colors hover:text-text-primary focus:text-text-primary'
const iconButtonClass =
  'inline-flex size-9 items-center justify-center rounded-lg border border-interface-stroke bg-comfy-menu-bg text-text-secondary transition-colors hover:bg-interface-button-hover-surface hover:text-text-primary'

const selectedTimeFilter = ref<TimeFilter>('all')
const selectedGenerationFilter = ref<GenerationFilter>('all')
const selectedSourceFilter = ref<SourceFilter>('all')
const selectedRecordId = ref<string | null>(
  workflowHistoryMockSeeds[0]?.id ?? null
)

const timeFilterOptions = computed<FilterOption<TimeFilter>[]>(() => [
  { label: t('workflowHistory.filters.allTime'), value: 'all' },
  { label: t('workflowHistory.filters.last7Days'), value: 'last7' },
  { label: t('workflowHistory.filters.last30Days'), value: 'last30' }
])

const generationFilterOptions = computed<FilterOption<GenerationFilter>[]>(
  () => [
    { label: t('workflowHistory.filters.allGenerations'), value: 'all' },
    { label: t('workflowHistory.filters.image'), value: 'image' },
    { label: t('workflowHistory.filters.video'), value: 'video' }
  ]
)

const sourceFilterOptions = computed<FilterOption<SourceFilter>[]>(() => [
  { label: t('workflowHistory.filters.allSources'), value: 'all' },
  { label: t('workflowHistory.filters.history'), value: 'history' }
])

const records = computed<WorkflowHistoryRecord[]>(() =>
  workflowHistoryMockSeeds.map((seed) => createRecord(seed))
)

const filteredRecords = computed<WorkflowHistoryRecord[]>(() =>
  records.value.filter((record) => {
    if (
      selectedGenerationFilter.value !== 'all' &&
      record.generationType !== selectedGenerationFilter.value
    ) {
      return false
    }

    if (
      selectedSourceFilter.value !== 'all' &&
      record.source !== selectedSourceFilter.value
    ) {
      return false
    }

    if (selectedTimeFilter.value === 'all') {
      return true
    }

    const days = selectedTimeFilter.value === 'last7' ? 7 : 30
    return isWithinLastDays(record.createdAt, days)
  })
)

useEventListener(window, 'keydown', (event: KeyboardEvent) => {
  if (event.key !== 'Escape' || !isVisible.value) {
    return
  }

  event.preventDefault()
  closeDrawer()
})

function closeDrawer() {
  isVisible.value = false
  emit('close')
}

function createRecord(seed: WorkflowHistoryMockSeed): WorkflowHistoryRecord {
  const workflowData = cloneWorkflowData(seed.workflowData)

  return {
    createdAt: new Date(seed.createdAt),
    generationType: seed.generationType,
    id: seed.id,
    isMinted: seed.isMinted,
    linkCount: workflowData.links?.length ?? 0,
    nodeCount: workflowData.nodes.length,
    previewSrc: createWorkflowPreview(
      workflowData,
      seed.title,
      seed.generationType
    ),
    source: 'history',
    summary: buildWorkflowSummary(workflowData),
    title: seed.title,
    workflowData
  }
}

function formatDate(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hour = String(date.getHours()).padStart(2, '0')
  const minute = String(date.getMinutes()).padStart(2, '0')
  const second = String(date.getSeconds()).padStart(2, '0')

  return `${year}-${month}-${day} ${hour}:${minute}:${second}`
}

function getSourceLabel(source: Exclude<SourceFilter, 'all'>) {
  return t(`workflowHistory.filters.${source}`)
}

function getGenerationLabel(generationType: MockGenerationType) {
  return t(`workflowHistory.filters.${generationType}`)
}

function getMintStatusLabel(isMinted: boolean) {
  return t(
    isMinted
      ? 'workflowHistory.status.minted'
      : 'workflowHistory.status.unminted'
  )
}

function isWithinLastDays(date: Date, days: number) {
  const millisecondsPerDay = 24 * 60 * 60 * 1000
  return Date.now() - date.getTime() <= days * millisecondsPerDay
}

async function showRecordOnCanvas(record: WorkflowHistoryRecord) {
  selectedRecordId.value = record.id

  try {
    await app.loadGraphData(
      cloneWorkflowData(record.workflowData),
      true,
      true,
      record.title
    )
  } catch (error) {
    console.error('Failed to load workflow history record:', error)
  }
}

function copyTitle(record: WorkflowHistoryRecord) {
  void copyWorkflowName(record)
}

async function copyWorkflowName(record: WorkflowHistoryRecord) {
  try {
    if (typeof navigator === 'undefined' || !navigator.clipboard) {
      return
    }

    await navigator.clipboard.writeText(record.title)
  } catch (error) {
    console.error('Failed to copy workflow title:', error)
  }
}

function downloadPreview(record: WorkflowHistoryRecord) {
  const link = document.createElement('a')
  link.href = record.previewSrc
  link.download = `${record.title}.svg`
  link.click()
}

function cloneWorkflowData(workflowData: ComfyWorkflowJSON): ComfyWorkflowJSON {
  return JSON.parse(JSON.stringify(workflowData)) as ComfyWorkflowJSON
}

function buildWorkflowSummary(workflowData: ComfyWorkflowJSON) {
  const summaryParts = [
    extractWorkflowSavePrefix(workflowData),
    extractWorkflowPrompt(workflowData),
    extractWorkflowCheckpoint(workflowData),
    extractWorkflowSize(workflowData)
  ].filter((value): value is string => Boolean(value))

  if (summaryParts.length > 0) {
    return summaryParts.join(' / ')
  }

  const nodeTypes = Array.from(
    new Set(workflowData.nodes.map((node) => node.type))
  ).slice(0, 4)

  if (nodeTypes.length === 0) {
    return t('workflowHistory.summaryFallback')
  }

  return nodeTypes.join(' / ')
}

function extractWorkflowSavePrefix(workflowData: ComfyWorkflowJSON) {
  const saveNode = findNodeByType(workflowData, 'SaveImage')
  const prefix = getNodeWidgetValue(saveNode, 0)

  return typeof prefix === 'string' && prefix.trim().length > 0
    ? prefix.trim()
    : null
}

function extractWorkflowPrompt(workflowData: ComfyWorkflowJSON) {
  const promptNode = workflowData.nodes.find((node) => {
    if (node.type !== 'CLIPTextEncode') {
      return false
    }

    const prompt = getNodeWidgetValue(node, 0)
    return typeof prompt === 'string' && prompt.trim().length > 0
  })
  const prompt = getNodeWidgetValue(promptNode, 0)

  return typeof prompt === 'string' && prompt.trim().length > 0
    ? prompt.trim()
    : null
}

function extractWorkflowCheckpoint(workflowData: ComfyWorkflowJSON) {
  const checkpointNode = findNodeByType(workflowData, 'CheckpointLoaderSimple')
  const checkpoint = getNodeWidgetValue(checkpointNode, 0)

  return typeof checkpoint === 'string' && checkpoint.trim().length > 0
    ? checkpoint.trim()
    : null
}

function extractWorkflowSize(workflowData: ComfyWorkflowJSON) {
  const latentNode = findNodeByType(workflowData, 'EmptyLatentImage')
  const width = getNodeWidgetValue(latentNode, 0)
  const height = getNodeWidgetValue(latentNode, 1)

  if (typeof width !== 'number' || typeof height !== 'number') {
    return null
  }

  return `${width}x${height}`
}

function findNodeByType(
  workflowData: ComfyWorkflowJSON,
  nodeType: string
): WorkflowNode | undefined {
  return workflowData.nodes.find((node) => node.type === nodeType)
}

function getNodeWidgetValue(node: WorkflowNode | undefined, index: number) {
  const widgetValues = node?.widgets_values

  if (Array.isArray(widgetValues)) {
    return widgetValues[index]
  }

  if (
    widgetValues &&
    typeof widgetValues === 'object' &&
    String(index) in widgetValues
  ) {
    return widgetValues[String(index)]
  }

  return undefined
}

function createWorkflowPreview(
  workflowData: ComfyWorkflowJSON,
  title: string,
  generationType: MockGenerationType
) {
  const nodeCount = workflowData.nodes.length
  const linkCount = workflowData.links?.length ?? 0
  const summary = buildWorkflowSummary(workflowData)
  const generationLabel = t(`workflowHistory.filters.${generationType}`)
  const nodeLabel = t('workflowHistory.stats.nodes', { count: nodeCount })
  const linkLabel = t('workflowHistory.stats.links', { count: linkCount })
  const accent = generationType === 'video' ? '#d7df63' : '#8de2d3'
  const background = generationType === 'video' ? '#3d4320' : '#18363b'

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" fill="none">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${background}" />
          <stop offset="100%" stop-color="#11120e" />
        </linearGradient>
      </defs>
      <rect width="640" height="400" rx="32" fill="url(#bg)" />
      <rect
        x="28"
        y="28"
        width="584"
        height="344"
        rx="28"
        fill="rgba(255,255,255,0.05)"
      />
      <text
        x="48"
        y="92"
        fill="#F6F6F2"
        font-family="Arial, sans-serif"
        font-size="32"
        font-weight="700"
      >
        ${escapeXml(title)}
      </text>
      <text
        x="48"
        y="136"
        fill="${accent}"
        font-family="Arial, sans-serif"
        font-size="22"
        font-weight="700"
        letter-spacing="2"
      >
        ${escapeXml(generationLabel)}
      </text>
      <text
        x="48"
        y="200"
        fill="#FFFFFF"
        fill-opacity="0.82"
        font-family="Arial, sans-serif"
        font-size="18"
      >
        ${escapeXml(summary)}
      </text>
      <text
        x="48"
        y="332"
        fill="#FFFFFF"
        fill-opacity="0.72"
        font-family="Arial, sans-serif"
        font-size="18"
      >
        ${escapeXml(nodeLabel)}
      </text>
      <text
        x="176"
        y="332"
        fill="#FFFFFF"
        fill-opacity="0.72"
        font-family="Arial, sans-serif"
        font-size="18"
      >
        ${escapeXml(linkLabel)}
      </text>
    </svg>
  `.trim()

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`
}

function escapeXml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}
</script>
