import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  getWorkflowContentApiUrl,
  getWorkflowListApiToken,
  getWorkflowListApiUrl
} from '@/config/workflowListApi'

describe('workflowListApi', () => {
  beforeEach(() => {
    localStorage.clear()
    window.history.replaceState({}, '', '/')
  })

  it('uses the localStorage token before the URL token', () => {
    localStorage.setItem('Aether-Token', 'local-storage-token')
    window.history.replaceState({}, '', '/?token=url-token')

    expect(getWorkflowListApiToken()).toBe('local-storage-token')
  })

  it('falls back to the URL token when localStorage has no token', () => {
    window.history.replaceState({}, '', '/?token=url-token')

    expect(getWorkflowListApiToken()).toBe('url-token')
  })

  it('returns the workflow list path in development', () => {
    vi.stubEnv('DEV', true)

    expect(getWorkflowListApiUrl()).toBe('/api/v1.0/workflows')

    vi.unstubAllEnvs()
  })

  it('returns the workflow content path in development', () => {
    vi.stubEnv('DEV', true)

    expect(getWorkflowContentApiUrl('QmHashA')).toBe('/ipfs/QmHashA')

    vi.unstubAllEnvs()
  })
})
