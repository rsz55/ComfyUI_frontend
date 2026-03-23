import { trimEnd } from 'es-toolkit'

const DEFAULT_WORKFLOW_LIST_API_BASE_URL = 'http://192.168.12.26:58081'
const DEFAULT_WORKFLOW_CONTENT_BASE_URL = 'http://192.168.1.200:8888'
const WORKFLOW_LIST_API_PATH = '/api/v1.0/workflows'
const WORKFLOW_CONTENT_API_PATH = '/ipfs'
export const WORKFLOW_LIST_PAGE_SIZE = 10

export function getWorkflowListApiBaseUrl(): string | null {
  return trimEnd(
    import.meta.env.VITE_WORKFLOW_LIST_API_BASE_URL ??
      DEFAULT_WORKFLOW_LIST_API_BASE_URL,
    '/'
  )
}

export function getWorkflowListApiUrl(): string | null {
  const baseUrl = getWorkflowListApiBaseUrl()
  if (!baseUrl) return null

  return import.meta.env.DEV
    ? WORKFLOW_LIST_API_PATH
    : `${baseUrl}${WORKFLOW_LIST_API_PATH}`
}

export function getWorkflowContentApiBaseUrl(): string | null {
  return trimEnd(
    import.meta.env.VITE_WORKFLOW_CONTENT_API_BASE_URL ??
      DEFAULT_WORKFLOW_CONTENT_BASE_URL,
    '/'
  )
}

export function getWorkflowContentApiUrl(workflowFile: string): string | null {
  const baseUrl = getWorkflowContentApiBaseUrl()
  if (!baseUrl) return null

  const encodedWorkflowFile = encodeURIComponent(workflowFile)

  return import.meta.env.DEV
    ? `${WORKFLOW_CONTENT_API_PATH}/${encodedWorkflowFile}`
    : `${baseUrl}${WORKFLOW_CONTENT_API_PATH}/${encodedWorkflowFile}`
}

export function getWorkflowListApiToken(): string | null {
  const localStorageToken = localStorage.getItem('Aether-Token')?.trim()
  if (localStorageToken) {
    return localStorageToken
  }

  const urlToken = new URLSearchParams(window.location.search).get('token')
  return urlToken?.trim() || null
}
