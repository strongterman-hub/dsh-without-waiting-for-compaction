import { readFileSync } from 'node:fs'
import { realpath, rename, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

function validateTask(task) {
  if (typeof task !== 'string' || !/^[a-z0-9][a-z0-9_.-]*$/i.test(task)) {
    throw new TypeError('Invalid evaluation task ID')
  }
}

/** Set the host's task selection before sending a foreground prompt. */
export async function selectTask(file, workspace, task) {
  validateTask(task)
  const directory = join(workspace, task)
  if (await realpath(directory) !== directory || !(await stat(directory)).isDirectory()) {
    throw new Error('Task directory must be a direct directory inside the evaluation root')
  }
  const temporary = `${file}.tmp`
  await writeFile(temporary, `${task}\n`, { mode: 0o600 })
  await rename(temporary, file)
}

export function reviewDirectory(file, workspace) {
  if (!file) return workspace
  let task
  try { task = readFileSync(file, 'utf8').trim() } catch (error) {
    if (error.code === 'ENOENT') return workspace
    throw error
  }
  validateTask(task)
  return join(workspace, task)
}
