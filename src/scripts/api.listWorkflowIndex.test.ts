import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/config/workflowListApi', () => ({
  WORKFLOW_LIST_PAGE_SIZE: 10,
  getWorkflowContentApiUrl: vi.fn(),
  getWorkflowListApiToken: vi.fn(),
  getWorkflowListApiUrl: vi.fn()
}))

import {
  getWorkflowContentApiUrl,
  getWorkflowListApiToken,
  getWorkflowListApiUrl
} from '@/config/workflowListApi'
import { api } from '@/scripts/api'

vi.stubGlobal('fetch', vi.fn())

describe('api.listWorkflowIndex', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    localStorage.clear()
    window.history.replaceState({}, '', '/')
    vi.mocked(getWorkflowContentApiUrl).mockReturnValue('/ipfs/QmHashA')
  })

  it('falls back to userdata workflow listing when no override is configured', async () => {
    const workflowList = [
      {
        path: 'a.json',
        modified: 123,
        size: 10
      }
    ]

    vi.mocked(getWorkflowListApiUrl).mockReturnValue(null)
    vi.mocked(getWorkflowListApiToken).mockReturnValue(null)
    const listUserDataFullInfo = vi
      .spyOn(api, 'listUserDataFullInfo')
      .mockResolvedValue(workflowList)

    const result = await api.listWorkflowIndex()

    expect(listUserDataFullInfo).toHaveBeenCalledWith('workflows')
    expect(global.fetch).not.toHaveBeenCalled()
    expect(result).toEqual({
      files: workflowList,
      total: workflowList.length,
      page: 1,
      pageSize: 10
    })
  })

  it('requests the configured workflow list API and normalizes the response', async () => {
    vi.mocked(getWorkflowListApiUrl).mockReturnValue('/api/v1.0/workflows')
    vi.mocked(getWorkflowListApiToken).mockReturnValue(null)
    vi.mocked(global.fetch).mockResolvedValue(
      new Response(
        JSON.stringify({
          code: 200,
          data: {
            total: 12,
            page: 1,
            page_size: 10,
            list: [
              {
                id: 1,
                name: 'test-1',
                workflow_file: 'hash-1',
                user_id: 'user-1',
                created_at: '2024-01-01T03:04:05.000Z',
                updated_at: '2024-01-02T03:04:05.000Z'
              },
              {
                id: 2,
                name: 'folder/b.json',
                workflow_file: 'hash-22',
                user_id: 'user-2',
                created_at: '2024-01-01T03:04:05.000Z',
                updated_at: '2024-01-03T03:04:05.000Z'
              }
            ]
          },
          msg: 'OK'
        }),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json'
          }
        }
      )
    )

    const result = await api.listWorkflowIndex()

    expect(global.fetch).toHaveBeenCalledWith(
      '/api/v1.0/workflows?page=1&page_size=10',
      {
        cache: 'no-cache',
        headers: undefined
      }
    )
    expect(result).toEqual({
      files: [
        {
          path: 'test-1.json',
          modified: new Date('2024-01-02T03:04:05.000Z').getTime(),
          size: 'hash-1'.length,
          workflowId: 1,
          workflowFile: 'hash-1'
        },
        {
          path: 'folder/b.json',
          modified: new Date('2024-01-03T03:04:05.000Z').getTime(),
          size: 'hash-22'.length,
          workflowId: 2,
          workflowFile: 'hash-22'
        }
      ],
      total: 12,
      page: 1,
      pageSize: 10
    })
  })

  it('accepts flexible registry payload field types when loading workflows', async () => {
    vi.mocked(getWorkflowListApiUrl).mockReturnValue('/api/v1.0/workflows')
    vi.mocked(getWorkflowListApiToken).mockReturnValue(null)
    vi.mocked(global.fetch).mockResolvedValue(
      new Response(
        JSON.stringify({
          code: '0',
          data: {
            total: '1',
            page: '1',
            page_size: '10',
            list: [
              {
                id: '9',
                name: 'typed-from-backend',
                workflow_file: 'hash-typed',
                user_id: 123,
                updated_at: 1710000000000
              }
            ]
          }
        }),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json'
          }
        }
      )
    )

    const result = await api.listWorkflowIndex()

    expect(result).toEqual({
      files: [
        {
          path: 'typed-from-backend.json',
          modified: 1710000000000,
          size: 'hash-typed'.length,
          workflowId: 9,
          workflowFile: 'hash-typed'
        }
      ],
      total: 1,
      page: 1,
      pageSize: 10
    })
  })

  it('accepts data and pagination list responses', async () => {
    vi.mocked(getWorkflowListApiUrl).mockReturnValue('/api/v1.0/workflows')
    vi.mocked(getWorkflowListApiToken).mockReturnValue(null)
    vi.mocked(global.fetch).mockResolvedValue(
      new Response(
        JSON.stringify({
          data: [
            {
              id: 'wf-1',
              name: 'pagination-shape',
              updated_at: '2024-01-02T03:04:05.000Z'
            }
          ],
          pagination: {
            offset: 10,
            limit: 10,
            total: 25,
            has_more: true
          }
        }),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json'
          }
        }
      )
    )

    const result = await api.listWorkflowIndex()

    expect(result).toEqual({
      files: [
        {
          path: 'pagination-shape.json',
          modified: new Date('2024-01-02T03:04:05.000Z').getTime(),
          size: 1,
          workflowFile: undefined,
          workflowId: undefined
        }
      ],
      total: 25,
      page: 2,
      pageSize: 10
    })
  })

  it('requests the target page with the fixed workflow page size', async () => {
    vi.mocked(getWorkflowListApiUrl).mockReturnValue('/api/v1.0/workflows')
    vi.mocked(getWorkflowListApiToken).mockReturnValue(null)
    vi.mocked(global.fetch).mockResolvedValue(
      new Response(
        JSON.stringify({
          code: 200,
          data: {
            total: 12,
            page: 2,
            page_size: 10,
            list: []
          },
          msg: 'OK'
        }),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json'
          }
        }
      )
    )

    await api.listWorkflowIndex({ page: 2 })

    expect(global.fetch).toHaveBeenCalledWith(
      '/api/v1.0/workflows?page=2&page_size=10',
      {
        cache: 'no-cache',
        headers: undefined
      }
    )
  })

  it('adds the workflow name filter to the workflow list request', async () => {
    vi.mocked(getWorkflowListApiUrl).mockReturnValue('/api/v1.0/workflows')
    vi.mocked(getWorkflowListApiToken).mockReturnValue(null)
    vi.mocked(global.fetch).mockResolvedValue(
      new Response(
        JSON.stringify({
          code: 200,
          data: {
            total: 1,
            page: 1,
            page_size: 10,
            list: []
          },
          msg: 'OK'
        }),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json'
          }
        }
      )
    )

    await api.listWorkflowIndex({ name: '测试工作流' })

    expect(global.fetch).toHaveBeenCalledWith(
      '/api/v1.0/workflows?page=1&page_size=10&name=%E6%B5%8B%E8%AF%95%E5%B7%A5%E4%BD%9C%E6%B5%81',
      {
        cache: 'no-cache',
        headers: undefined
      }
    )
  })

  it('adds the configured token to the Authorization header', async () => {
    vi.mocked(getWorkflowListApiUrl).mockReturnValue('/api/v1.0/workflows')
    vi.mocked(getWorkflowListApiToken).mockReturnValue('test-token')
    vi.mocked(global.fetch).mockResolvedValue(
      new Response(
        JSON.stringify({
          code: 200,
          data: {
            total: 1,
            page: 1,
            page_size: 10,
            list: [
              {
                id: 1,
                name: 'token-protected',
                workflow_file: 'hash-1',
                user_id: 'user-1',
                created_at: '2024-01-01T03:04:05.000Z',
                updated_at: '2024-01-02T03:04:05.000Z'
              }
            ]
          },
          msg: 'OK'
        }),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json'
          }
        }
      )
    )

    await api.listWorkflowIndex()

    expect(global.fetch).toHaveBeenCalledWith(
      '/api/v1.0/workflows?page=1&page_size=10',
      {
        cache: 'no-cache',
        headers: {
          Authorization: 'test-token'
        }
      }
    )
  })

  it('uses the token from the current page URL for the Authorization header', async () => {
    vi.mocked(getWorkflowListApiUrl).mockReturnValue('/api/v1.0/workflows')
    vi.mocked(getWorkflowListApiToken).mockImplementation(() =>
      new URLSearchParams(window.location.search).get('token')
    )
    window.history.replaceState({}, '', '/?token=url-token')
    vi.mocked(global.fetch).mockResolvedValue(
      new Response(
        JSON.stringify({
          code: 200,
          data: {
            total: 1,
            page: 1,
            page_size: 10,
            list: [
              {
                id: 1,
                name: 'token-from-url',
                workflow_file: 'hash-1',
                user_id: 'user-1',
                created_at: '2024-01-01T03:04:05.000Z',
                updated_at: '2024-01-02T03:04:05.000Z'
              }
            ]
          },
          msg: 'OK'
        }),
        {
          status: 200,
          headers: {
            'Content-Type': 'application/json'
          }
        }
      )
    )

    await api.listWorkflowIndex()

    expect(global.fetch).toHaveBeenCalledWith(
      '/api/v1.0/workflows?page=1&page_size=10',
      {
        cache: 'no-cache',
        headers: {
          Authorization: 'url-token'
        }
      }
    )
  })

  it('stores workflow metadata using the workflow registry endpoint', async () => {
    vi.mocked(getWorkflowListApiUrl).mockReturnValue('/api/v1.0/workflows')
    vi.mocked(getWorkflowListApiToken).mockReturnValue('test-token')
    vi.mocked(global.fetch).mockResolvedValue(
      new Response(
        JSON.stringify({
          code: 201,
          data: {
            id: 123
          }
        }),
        {
          status: 201
        }
      )
    )

    const workflowId = await api.createWorkflowRecord('test', 'ipfs-hash-123')

    expect(global.fetch).toHaveBeenCalledWith('/api/v1.0/workflows', {
      method: 'POST',
      cache: 'no-cache',
      headers: {
        Authorization: 'test-token',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: 'test',
        workflow_file: 'ipfs-hash-123'
      })
    })
    expect(workflowId).toBe(123)
  })

  it('updates workflow metadata using the workflow registry endpoint', async () => {
    vi.mocked(getWorkflowListApiUrl).mockReturnValue('/api/v1.0/workflows')
    vi.mocked(getWorkflowListApiToken).mockReturnValue('test-token')
    vi.mocked(global.fetch).mockResolvedValue(
      new Response(
        JSON.stringify({
          code: 200,
          data: {
            id: 123
          }
        }),
        {
          status: 200
        }
      )
    )

    const workflowId = await api.updateWorkflowRecord(
      123,
      'renamed-test',
      'ipfs-hash-456'
    )

    expect(global.fetch).toHaveBeenCalledWith('/api/v1.0/workflows/123', {
      method: 'PUT',
      cache: 'no-cache',
      headers: {
        Authorization: 'test-token',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: 'renamed-test',
        workflow_file: 'ipfs-hash-456'
      })
    })
    expect(workflowId).toBe(123)
  })

  it('deletes workflow metadata using the workflow registry endpoint', async () => {
    vi.mocked(getWorkflowListApiUrl).mockReturnValue('/api/v1.0/workflows')
    vi.mocked(getWorkflowListApiToken).mockReturnValue('test-token')
    vi.mocked(global.fetch).mockResolvedValue(
      new Response(null, {
        status: 204
      })
    )

    await api.deleteWorkflowRecord(123)

    expect(global.fetch).toHaveBeenCalledWith('/api/v1.0/workflows/123', {
      method: 'DELETE',
      cache: 'no-cache',
      headers: {
        Authorization: 'test-token'
      }
    })
  })

  it('loads workflow content from the configured ipfs endpoint', async () => {
    vi.mocked(getWorkflowContentApiUrl).mockReturnValue('/ipfs/QmHashA')
    vi.mocked(getWorkflowListApiToken).mockReturnValue('test-token')
    vi.mocked(global.fetch).mockResolvedValue(
      new Response('{"id":"workflow"}', {
        status: 200
      })
    )

    const response = await api.getWorkflowContent('QmHashA')

    expect(global.fetch).toHaveBeenCalledWith('/ipfs/QmHashA', {
      cache: 'no-cache',
      headers: {
        Authorization: 'test-token'
      }
    })
    expect(await response.text()).toBe('{"id":"workflow"}')
  })
})
