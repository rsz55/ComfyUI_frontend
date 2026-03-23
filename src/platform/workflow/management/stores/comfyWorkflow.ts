import { markRaw } from 'vue'

import { t } from '@/i18n'
import type { ChangeTracker } from '@/scripts/changeTracker'
import { api } from '@/scripts/api'
import type { AppMode } from '@/composables/useAppMode'
import type { NodeId } from '@/lib/litegraph/src/LGraphNode'
import { UserFile } from '@/stores/userFileStore'
import type { ComfyWorkflowJSON } from '@/platform/workflow/validation/schemas/workflowSchema'
import type { MissingModelCandidate } from '@/platform/missingModel/types'
import type { MissingNodeType } from '@/types/comfy'
import { getPathDetails } from '@/utils/formatUtil'

export interface LinearData {
  inputs: [NodeId, string][]
  outputs: NodeId[]
}

export interface PendingWarnings {
  missingNodeTypes?: MissingNodeType[]
  // TODO: Currently unused — missing models are surfaced directly on every
  // graph load. Reserved for future per-workflow missing model state management.
  missingModelCandidates?: MissingModelCandidate[]
}

async function storeWorkflowRecord(
  workflow: ComfyWorkflow,
  name: string,
  workflowFile: string
) {
  workflow.workflowFile = workflowFile

  try {
    if (workflow.workflowId !== null) {
      await api.updateWorkflowRecord(workflow.workflowId, name, workflowFile)
      return
    }

    const createdWorkflowId = await api.createWorkflowRecord(name, workflowFile)
    if (createdWorkflowId !== null) {
      workflow.workflowId = createdWorkflowId
    }
  } catch (error) {
    console.error(
      `Failed to store workflow record for '${workflow.path}'`,
      error
    )
  }
}

export class ComfyWorkflow extends UserFile {
  static readonly basePath: string = 'workflows/'
  readonly tintCanvasBg?: string

  /**
   * The change tracker for the workflow. Non-reactive raw object.
   */
  changeTracker: ChangeTracker | null = null
  /**
   * Whether the workflow has been modified comparing to the initial state.
   */
  _isModified: boolean = false
  /**
   * Warnings deferred from load time, shown when the workflow is first focused.
   */
  pendingWarnings: PendingWarnings | null = null
  /**
   * Initial app mode derived from the serialized workflow (extra.linearMode).
   * - `undefined`: not yet resolved (first load hasn't happened)
   * - `null`: resolved, but no mode was set (never builder-saved)
   * - `AppMode`: resolved to a specific mode
   */
  initialMode: AppMode | null | undefined = undefined
  /**
   * Current app mode set by the user during the session.
   * Takes precedence over initialMode when present.
   */
  activeMode: AppMode | null = null
  /**
   * @param options The path, modified, and size of the workflow.
   * Note: path is the full path, including the 'workflows/' prefix.
   */
  workflowId: number | null
  workflowFile: string | null

  constructor(options: {
    path: string
    modified: number
    size: number
    workflowId?: number
    workflowFile?: string
  }) {
    super(options.path, options.modified, options.size)
    this.workflowId = options.workflowId ?? null
    this.workflowFile = options.workflowFile ?? null
  }

  override get key() {
    return this.path.substring(ComfyWorkflow.basePath.length)
  }

  override get loadPath() {
    return this.workflowFile ?? this.path
  }

  override async requestLoad(): Promise<Response> {
    return this.workflowFile
      ? api.getWorkflowContent(this.workflowFile)
      : super.requestLoad()
  }

  get activeState(): ComfyWorkflowJSON | null {
    return this.changeTracker?.activeState ?? null
  }

  get initialState(): ComfyWorkflowJSON | null {
    return this.changeTracker?.initialState ?? null
  }

  override get isLoaded(): boolean {
    return this.changeTracker !== null
  }

  override get isModified(): boolean {
    return this._isModified
  }

  override set isModified(value: boolean) {
    this._isModified = value
  }

  /**
   * Load the workflow content from remote storage. Directly returns the loaded
   * workflow if the content is already loaded.
   *
   * @param force Whether to force loading the content even if it is already loaded.
   * @returns this
   */
  override async load({ force = false }: { force?: boolean } = {}): Promise<
    this & LoadedComfyWorkflow
  > {
    const { useWorkflowDraftStore } =
      await import('@/platform/workflow/persistence/stores/workflowDraftStore')
    const { useSettingStore } = await import('@/platform/settings/settingStore')
    const draftStore = useWorkflowDraftStore()
    const persistEnabled = useSettingStore().get('Comfy.Workflow.Persist')
    let draft =
      !force && persistEnabled ? draftStore.getDraft(this.path) : undefined
    let draftState: ComfyWorkflowJSON | null = null
    let draftContent: string | null = null

    if (draft) {
      if (draft.updatedAt < this.lastModified) {
        draftStore.removeDraft(this.path)
        draft = undefined
      }
    }

    if (draft) {
      try {
        draftState = JSON.parse(draft.data)
        draftContent = draft.data
      } catch (err) {
        console.warn('Failed to parse workflow draft, clearing it', err)
        draftStore.removeDraft(this.path)
      }
    }

    await super.load({ force })
    if (!force && this.isLoaded) return this as this & LoadedComfyWorkflow

    if (this.originalContent == null) {
      throw new Error(
        `[ASSERT] Workflow content should be loaded for '${this.path}'`
      )
    }
    if (this.originalContent.trim().length === 0) {
      throw new Error(`Workflow content is empty for '${this.path}'`)
    }

    const initialState = JSON.parse(this.originalContent)
    const { ChangeTracker } = await import('@/scripts/changeTracker')
    this.changeTracker = markRaw(new ChangeTracker(this, initialState))
    if (draftState && draftContent) {
      this.changeTracker.activeState = draftState
      this.content = draftContent
      this._isModified = true
      draftStore.markDraftUsed(this.path)
    }
    return this as this & LoadedComfyWorkflow
  }

  override unload(): void {
    this.changeTracker = null
    this.activeMode = null
    super.unload()
  }

  override async delete(): Promise<void> {
    if (this.isTemporary) return

    if (this.workflowId !== null) {
      await api.deleteWorkflowRecord(this.workflowId)
      return
    }

    await super.delete()
  }

  override async rename(newPath: string): Promise<UserFile> {
    if (this.workflowId === null) {
      return await super.rename(newPath)
    }

    const workflowFile = this.workflowFile ?? this.lastSavedIpfsHash
    if (!workflowFile) {
      this.updatePath(newPath)
      return this
    }

    const { filename } = getPathDetails(newPath)

    await api.updateWorkflowRecord(this.workflowId, filename, workflowFile)
    this.updatePath(newPath)

    return this
  }

  override async save() {
    const { useWorkflowDraftStore } =
      await import('@/platform/workflow/persistence/stores/workflowDraftStore')
    const draftStore = useWorkflowDraftStore()
    this.content = JSON.stringify(this.activeState)
    // Force save to ensure the content is updated in remote storage incase
    // the isModified state is screwed by changeTracker.
    const ret = await super.save({ force: true })
    if (this.lastSavedIpfsHash) {
      await storeWorkflowRecord(this, this.filename, this.lastSavedIpfsHash)
    }
    this.changeTracker?.reset()
    this.isModified = false
    draftStore.removeDraft(this.path)
    return ret
  }

  /**
   * Save the workflow as a new file.
   * @param path The path to save the workflow to. Note: with 'workflows/' prefix.
   * @returns this
   */
  override async saveAs(path: string) {
    const { useWorkflowDraftStore } =
      await import('@/platform/workflow/persistence/stores/workflowDraftStore')
    const draftStore = useWorkflowDraftStore()
    this.content = JSON.stringify(this.activeState)
    const result = await super.saveAs(path)
    if (result.lastSavedIpfsHash) {
      try {
        await api.createWorkflowRecord(
          result.filename,
          result.lastSavedIpfsHash
        )
      } catch (error) {
        console.error(
          `Failed to store workflow record for '${result.path}'`,
          error
        )
      }
    }
    draftStore.removeDraft(path)
    return result
  }

  async promptSave(): Promise<string | null> {
    const { useDialogService } = await import('@/services/dialogService')
    return await useDialogService().prompt({
      title: t('workflowService.saveWorkflow'),
      message: t('workflowService.enterFilenamePrompt'),
      defaultValue: this.filename
    })
  }
}

export interface LoadedComfyWorkflow extends ComfyWorkflow {
  isLoaded: true
  originalContent: string
  content: string
  changeTracker: ChangeTracker
  initialState: ComfyWorkflowJSON
  activeState: ComfyWorkflowJSON
}
