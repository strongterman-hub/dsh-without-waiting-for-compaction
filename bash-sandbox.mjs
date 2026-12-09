import { execFile, spawnSync } from 'node:child_process'
import { defineTool } from '@deepseek-ai/dsh-tools'

const bwrap = '/usr/bin/bwrap'
const timeout = 300_000

/** Preserve the existing foreground SDK sandbox policy independently of Context Curator. */
export function foregroundSandboxPatch(cwd) {
  const runner = ['bwrap', '--unshare-net']
  const probe = spawnSync(runner[0], [
    ...runner.slice(1), '--ro-bind', '/', '/', '--dev', '/dev',
    '--unshare-pid', '--proc', '/proc', '--die-with-parent', '--', '/bin/true',
  ], { cwd, stdio: 'ignore', timeout: 3000 })
  if (probe.status !== 0) return []
  return [{ id: 'sandbox', config: { runnerCommand: runner, runnerFailureSignatures: ['bwrap:'] } }]
}

/** Register this tool only for a Context Curator reviewer and only when the isolated mount works. */
export function reviewBash(workspace, cwd) {
  const profile = [
    '--unshare-all', '--new-session', '--die-with-parent', '--cap-drop', 'ALL', '--clearenv',
    '--setenv', 'PATH', '/usr/bin:/bin', '--setenv', 'LANG', 'C.UTF-8',
    '--ro-bind', '/usr/bin', '/usr/bin', '--ro-bind', '/usr/lib', '/usr/lib',
    '--ro-bind-try', '/usr/lib64', '/usr/lib64',
    '--symlink', 'usr/bin', '/bin', '--symlink', 'usr/lib', '/lib', '--symlink', 'usr/lib64', '/lib64',
    '--dev', '/dev', '--proc', '/proc',
    '--ro-bind', workspace, workspace, '--chdir', cwd, '--remount-ro', '/', '--',
  ]
  if (spawnSync(bwrap, [...profile, '/bin/true'], { cwd, stdio: 'ignore', env: {}, timeout: 3000 }).status !== 0) {
    return undefined
  }
  return defineTool({
    name: 'bash',
    description: 'Inspect your evaluation workspace with a read-only shell. Each command starts at the review origin.',
    parameters: { command: { type: 'string', required: true, description: 'Read-only Bash command' } },
    output: { schema: { type: 'string' }, render: (_, value) => [{ type: 'text', text: value }] },
    async execute({ command }, { signal }) {
      if (!command.trim()) throw new Error('Bash command must not be empty')
      signal.throwIfAborted()
      return new Promise((resolve, reject) => {
        const child = execFile(bwrap, [...profile, '/bin/bash', '--noprofile', '--norc', '-c', command], {
          cwd, env: {}, timeout, maxBuffer: 64 * 1024, killSignal: 'SIGKILL',
        }, (error, stdout, stderr) => {
          signal.removeEventListener('abort', abort)
          if (signal.aborted) return reject(signal.reason)
          if (error && typeof error.code !== 'number') return reject(new Error('The isolated Context Curator shell did not finish normally'))
          const output = [stdout.trimEnd(), stderr.trimEnd()].filter(Boolean).join('\n')
          resolve([output.slice(0, 16_000), '[Command finished with exit code ' + (error?.code ?? 0) + ']'].filter(Boolean).join('\n'))
        })
        const abort = () => child.kill('SIGKILL')
        signal.addEventListener('abort', abort, { once: true })
      })
    },
  })
}
