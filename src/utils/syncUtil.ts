import { api } from '@/scripts/api'
import type { UserDataFullInfo } from '@/schemas/apiSchema'

type SyncEntityFile<TFile extends UserDataFullInfo = UserDataFullInfo> =
  TFile & {
    path: string
  }

function prefixSyncEntityPaths<TFile extends UserDataFullInfo>(
  dir: string,
  files: TFile[]
): SyncEntityFile<TFile>[] {
  return files.map((file) => ({
    ...file,
    path: dir ? `${dir}/${file.path}` : file.path
  }))
}

/**
 * Sync entities from a known list of files to the entityByPath map.
 * @param dir The directory the files belong to
 * @param entityByPath The map to sync to
 * @param files The files to sync from
 * @param createEntity A function to create an entity from a file
 * @param updateEntity A function to update an entity from a file
 * @param exclude A function to exclude an entity
 */
export function syncEntitiesWithFiles<T, TFile extends UserDataFullInfo>(
  dir: string,
  entityByPath: Record<string, T>,
  files: TFile[],
  createEntity: (file: SyncEntityFile<TFile>) => T,
  updateEntity: (entity: T, file: SyncEntityFile<TFile>) => void,
  exclude: (file: T) => boolean = () => false
) {
  const prefixedFiles = prefixSyncEntityPaths(dir, files)

  for (const file of prefixedFiles) {
    const existingEntity = entityByPath[file.path]

    if (!existingEntity) {
      entityByPath[file.path] = createEntity(file)
    } else if (exclude(existingEntity)) {
      continue
    } else {
      updateEntity(existingEntity, file)
    }
  }

  for (const [path, entity] of Object.entries(entityByPath)) {
    if (exclude(entity)) continue
    if (!prefixedFiles.some((file) => file.path === path)) {
      delete entityByPath[path]
    }
  }
}

/**
 * Sync entities from the API to the entityByPath map.
 * @param dir The directory to sync from
 * @param entityByPath The map to sync to
 * @param createEntity A function to create an entity from a file
 * @param updateEntity A function to update an entity from a file
 * @param exclude A function to exclude an entity
 */
export async function syncEntities<T>(
  dir: string,
  entityByPath: Record<string, T>,
  createEntity: (file: SyncEntityFile) => T,
  updateEntity: (entity: T, file: SyncEntityFile) => void,
  exclude: (file: T) => boolean = () => false
) {
  const files = await api.listUserDataFullInfo(dir)
  syncEntitiesWithFiles(
    dir,
    entityByPath,
    files,
    createEntity,
    updateEntity,
    exclude
  )
}
