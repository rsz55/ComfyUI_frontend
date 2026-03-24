<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import Button from '@/components/ui/button/Button.vue'
import { buildTooltipConfig } from '@/composables/useTooltipConfig'

import WorkflowHistoryDrawer from './WorkflowHistoryDrawer.vue'

const showWorkflowHistoryDrawer = ref(false)

const { t } = useI18n()

const tooltipConfig = computed(() =>
  buildTooltipConfig(t('workflowHistory.tooltip'))
)

function openWorkflowHistory() {
  showWorkflowHistoryDrawer.value = true
}
</script>

<template>
  <Button
    v-tooltip.bottom="tooltipConfig"
    variant="secondary"
    size="icon"
    :aria-label="t('workflowHistory.tooltip')"
    data-testid="workflow-history-trigger"
    @pointerdown.stop
    @click="openWorkflowHistory"
  >
    <i class="icon-[lucide--history] size-4" />
  </Button>

  <Teleport to="body">
    <WorkflowHistoryDrawer v-model="showWorkflowHistoryDrawer" />
  </Teleport>
</template>
