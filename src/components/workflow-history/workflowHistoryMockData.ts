import type { ComfyWorkflowJSON } from '@/platform/workflow/validation/schemas/workflowSchema'

export type MockGenerationType = 'image' | 'video'

export interface WorkflowHistoryMockSeed {
  createdAt: string
  generationType: MockGenerationType
  id: string
  isMinted: boolean
  title: string
  workflowData: ComfyWorkflowJSON
}

export const workflowHistoryMockSeeds: WorkflowHistoryMockSeed[] = [
  {
    createdAt: '2026-03-16T16:11:15+08:00',
    generationType: 'image',
    id: 'sample-cat-poster',
    isMinted: true,
    title: '小猫海报',
    workflowData: createWorkflowFixture({
      filenamePrefix: '小猫海报',
      id: '00000000-0000-0000-0000-000000000001',
      prompt: '一只蓬松的小猫海报'
    })
  },
  {
    createdAt: '2026-03-15T19:24:08+08:00',
    generationType: 'video',
    id: 'sample-running-pig',
    isMinted: true,
    title: '奔跑小猪',
    workflowData: createWorkflowFixture({
      filenamePrefix: '奔跑小猪',
      id: '00000000-0000-0000-0000-000000000002',
      includeVideoNode: true,
      prompt: '热闹集市里奔跑的小猪',
      width: 720,
      height: 720
    })
  },
  {
    createdAt: '2026-03-03T11:17:08+08:00',
    generationType: 'image',
    id: 'sample-portrait-girl',
    isMinted: false,
    title: '女孩肖像',
    workflowData: createWorkflowFixture({
      filenamePrefix: '女孩肖像',
      id: '00000000-0000-0000-0000-000000000003',
      prompt: '暖光人像插画'
    })
  },
  {
    createdAt: '2026-01-29T13:51:06+08:00',
    generationType: 'video',
    id: 'sample-city-night',
    isMinted: true,
    title: '夜景短片',
    workflowData: createWorkflowFixture({
      filenamePrefix: '夜景短片',
      id: '00000000-0000-0000-0000-000000000004',
      includeVideoNode: true,
      prompt: '电影感城市夜景穿梭',
      width: 768,
      height: 432
    })
  }
]

function createWorkflowFixture(options: {
  filenamePrefix: string
  height?: number
  id: string
  includeVideoNode?: boolean
  prompt: string
  width?: number
}): ComfyWorkflowJSON {
  const {
    filenamePrefix,
    height = 512,
    id,
    includeVideoNode = false,
    prompt,
    width = 512
  } = options

  return {
    id,
    revision: 0,
    last_node_id: includeVideoNode ? 21 : 20,
    last_link_id: 13,
    nodes: [
      {
        id: 10,
        type: 'VAEDecode',
        pos: [10078.611605453665, -618.6688146551966],
        size: [140, 46],
        flags: {},
        order: 0,
        mode: 0,
        inputs: [
          {
            localized_name: 'Latent',
            name: 'samples',
            type: 'LATENT',
            link: null
          },
          {
            localized_name: 'vae',
            name: 'vae',
            type: 'VAE',
            link: null
          }
        ],
        outputs: [
          {
            localized_name: 'Image',
            name: 'IMAGE',
            type: 'IMAGE',
            links: null
          }
        ],
        properties: {
          'Node name for S&R': 'VAEDecode'
        },
        widgets_values: []
      },
      {
        id: 6,
        type: 'CheckpointLoaderSimple',
        pos: [9565.43666758891, -940.283612153254],
        size: [213.4576171875, 113.92153617443103],
        flags: {},
        order: 1,
        mode: 0,
        inputs: [
          {
            localized_name: 'Checkpoint name',
            name: 'ckpt_name',
            type: 'COMBO',
            widget: {
              name: 'ckpt_name'
            },
            link: null
          }
        ],
        outputs: [
          {
            localized_name: 'Model',
            name: 'MODEL',
            type: 'MODEL',
            links: [6]
          },
          {
            localized_name: 'CLIP',
            name: 'CLIP',
            type: 'CLIP',
            links: [5]
          },
          {
            localized_name: 'VAE',
            name: 'VAE',
            type: 'VAE',
            links: [7]
          }
        ],
        properties: {
          'Node name for S&R': 'CheckpointLoaderSimple'
        },
        widgets_values: ['v1-5-pruned-emaonly.safetensors']
      },
      {
        id: 7,
        type: 'CLIPTextEncode',
        pos: [9897.106085776855, -650.5118141211055],
        size: [400, 200],
        flags: {},
        order: 4,
        mode: 0,
        inputs: [
          {
            localized_name: 'clip',
            name: 'clip',
            type: 'CLIP',
            link: 5
          },
          {
            localized_name: 'text',
            name: 'text',
            type: 'STRING',
            widget: {
              name: 'text'
            },
            link: null
          }
        ],
        outputs: [
          {
            localized_name: 'conditioning',
            name: 'CONDITIONING',
            type: 'CONDITIONING',
            links: [8]
          }
        ],
        properties: {
          'Node name for S&R': 'CLIPTextEncode'
        },
        widgets_values: [prompt]
      },
      {
        id: 12,
        type: 'EmptyLatentImage',
        pos: [10041.99200301366, -242.9208233172548],
        size: [270, 106],
        flags: {},
        order: 2,
        mode: 0,
        inputs: [
          {
            localized_name: 'width',
            name: 'width',
            type: 'INT',
            widget: {
              name: 'width'
            },
            link: null
          },
          {
            localized_name: 'height',
            name: 'height',
            type: 'INT',
            widget: {
              name: 'height'
            },
            link: null
          },
          {
            localized_name: 'batch size',
            name: 'batch_size',
            type: 'INT',
            widget: {
              name: 'batch_size'
            },
            link: null
          }
        ],
        outputs: [
          {
            localized_name: 'Latent',
            name: 'LATENT',
            type: 'LATENT',
            links: [9]
          }
        ],
        properties: {
          'Node name for S&R': 'EmptyLatentImage'
        },
        widgets_values: [width, height, 1]
      },
      {
        id: 16,
        type: 'VAEDecode',
        pos: [9505.436813354814, -559.7591636071307],
        size: [140, 46],
        flags: {},
        order: 7,
        mode: 0,
        inputs: [
          {
            localized_name: 'Latent',
            name: 'samples',
            type: 'LATENT',
            link: 11
          },
          {
            localized_name: 'vae',
            name: 'vae',
            type: 'VAE',
            link: 7
          }
        ],
        outputs: [
          {
            localized_name: 'Image',
            name: 'IMAGE',
            type: 'IMAGE',
            links: [10]
          }
        ],
        properties: {
          'Node name for S&R': 'VAEDecode'
        },
        widgets_values: []
      },
      {
        id: 15,
        type: 'KSampler',
        pos: [10705.91970071682, -570.9042425733803],
        size: [270, 262],
        flags: {},
        order: 6,
        mode: 0,
        inputs: [
          {
            localized_name: 'model',
            name: 'model',
            type: 'MODEL',
            link: 6
          },
          {
            localized_name: 'positive',
            name: 'positive',
            type: 'CONDITIONING',
            link: 8
          },
          {
            localized_name: 'negative',
            name: 'negative',
            type: 'CONDITIONING',
            link: 12
          },
          {
            localized_name: 'latent image',
            name: 'latent_image',
            type: 'LATENT',
            link: 9
          },
          {
            localized_name: 'seed',
            name: 'seed',
            type: 'INT',
            widget: {
              name: 'seed'
            },
            link: null
          },
          {
            localized_name: 'steps',
            name: 'steps',
            type: 'INT',
            widget: {
              name: 'steps'
            },
            link: null
          },
          {
            localized_name: 'cfg',
            name: 'cfg',
            type: 'FLOAT',
            widget: {
              name: 'cfg'
            },
            link: null
          },
          {
            localized_name: 'sampler name',
            name: 'sampler_name',
            type: 'COMBO',
            widget: {
              name: 'sampler_name'
            },
            link: null
          },
          {
            localized_name: 'scheduler',
            name: 'scheduler',
            type: 'COMBO',
            widget: {
              name: 'scheduler'
            },
            link: null
          },
          {
            localized_name: 'denoise',
            name: 'denoise',
            type: 'FLOAT',
            widget: {
              name: 'denoise'
            },
            link: null
          }
        ],
        outputs: [
          {
            localized_name: 'Latent',
            name: 'LATENT',
            type: 'LATENT',
            links: [11]
          }
        ],
        properties: {
          'Node name for S&R': 'KSampler'
        },
        widgets_values: [
          1005648394523952,
          'randomize',
          20,
          8,
          'euler',
          'simple',
          1
        ]
      },
      {
        id: 20,
        type: 'CheckpointLoaderSimple',
        pos: [9925.213168678627, 130.33762548619558],
        size: [273.4576171875, 98],
        flags: {},
        order: 3,
        mode: 0,
        inputs: [
          {
            localized_name: 'Checkpoint name',
            name: 'ckpt_name',
            type: 'COMBO',
            widget: {
              name: 'ckpt_name'
            },
            link: null
          }
        ],
        outputs: [
          {
            localized_name: 'Model',
            name: 'MODEL',
            type: 'MODEL',
            links: null
          },
          {
            localized_name: 'CLIP',
            name: 'CLIP',
            type: 'CLIP',
            links: [13]
          },
          {
            localized_name: 'VAE',
            name: 'VAE',
            type: 'VAE',
            links: null
          }
        ],
        properties: {
          'Node name for S&R': 'CheckpointLoaderSimple'
        },
        widgets_values: ['v1-5-pruned-emaonly.safetensors']
      },
      {
        id: 19,
        type: 'CLIPTextEncode',
        pos: [10457.628985598112, -130.61618004454556],
        size: [400, 200],
        flags: {},
        order: 5,
        mode: 0,
        inputs: [
          {
            localized_name: 'clip',
            name: 'clip',
            type: 'CLIP',
            link: 13
          },
          {
            localized_name: 'text',
            name: 'text',
            type: 'STRING',
            widget: {
              name: 'text'
            },
            link: null
          }
        ],
        outputs: [
          {
            localized_name: 'conditioning',
            name: 'CONDITIONING',
            type: 'CONDITIONING',
            links: [12]
          }
        ],
        properties: {
          'Node name for S&R': 'CLIPTextEncode'
        },
        widgets_values: ['']
      },
      {
        id: 18,
        type: 'SaveImage',
        pos: [9572.3071413864, -110.77214959657772],
        size: [270, 270],
        flags: {},
        order: 8,
        mode: 0,
        inputs: [
          {
            localized_name: 'images',
            name: 'images',
            type: 'IMAGE',
            link: 10
          },
          {
            localized_name: 'filename prefix',
            name: 'filename_prefix',
            type: 'STRING',
            widget: {
              name: 'filename_prefix'
            },
            link: null
          }
        ],
        outputs: [],
        properties: {},
        widgets_values: [filenamePrefix]
      },
      ...(includeVideoNode
        ? [
            {
              id: 21,
              type: 'VHS_VideoCombine',
              pos: [9880, 270] as [number, number],
              size: [260, 94] as [number, number],
              flags: {},
              order: 9,
              mode: 0,
              inputs: [
                {
                  localized_name: 'images',
                  name: 'images',
                  type: 'IMAGE',
                  link: 10
                }
              ],
              outputs: [],
              properties: {
                'Node name for S&R': 'VHS_VideoCombine'
              },
              widgets_values: ['sample-video-output']
            }
          ]
        : [])
    ],
    links: [
      [5, 6, 1, 7, 0, 'CLIP'],
      [6, 6, 0, 15, 0, 'MODEL'],
      [7, 6, 2, 16, 1, 'VAE'],
      [8, 7, 0, 15, 1, 'CONDITIONING'],
      [9, 12, 0, 15, 3, 'LATENT'],
      [10, 16, 0, 18, 0, 'IMAGE'],
      [11, 15, 0, 16, 0, 'LATENT'],
      [12, 19, 0, 15, 2, 'CONDITIONING'],
      [13, 20, 1, 19, 0, 'CLIP']
    ],
    groups: [],
    config: {},
    extra: {
      ds: {
        scale: 0.7613097904729166,
        offset: [-8352.703999667552, 1074.603366345265]
      },
      workflowRendererVersion: 'LG'
    },
    version: 0.4
  }
}
