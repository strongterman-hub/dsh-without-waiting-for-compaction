import assert from 'node:assert/strict'
import { test } from 'node:test'
import { compareVersions, selectUpdateTarget } from '../index.mjs'

const pluginName = 'dsh-without-waiting-for-compaction'
const repository = 'https://github.com/strongterman-hub/dsh-without-waiting-for-compaction.git'
const commit = letter => letter.repeat(40)
const spec = (letter, path) => `git+${repository}#${commit(letter)}${path === undefined ? '' : `&path:/${path}`}`
const source = (letter, path) => ({
  type: 'git', url: repository, commit: commit(letter),
  ...(path === undefined ? {} : { path }),
})
const manifest = versions => ({ plugins: [{ name: pluginName, versions }] })

test('version comparison follows semantic-version precedence', () => {
  assert.equal(compareVersions('0.4.0', '0.3.9'), 1)
  assert.equal(compareVersions('0.4.0', '0.4.0'), 0)
  assert.equal(compareVersions('0.4.0+build.1', '0.4.0'), 0)
  assert.equal(compareVersions('0.4.0-rc.1', '0.4.0'), -1)
  assert.equal(compareVersions('0.4.0-rc.2', '0.4.0-rc.10'), -1)
  assert.equal(compareVersions('0.4.0-alpha', '0.4.0-beta'), -1)
  assert.equal(compareVersions('0.4.0-1', '0.4.0-alpha'), -1)
  assert.equal(compareVersions('not-a-version', '0.4.0'), null)
})

test('update target prefers the newest stable newer Git release', () => {
  const value = manifest([
    { version: '0.5.0-rc.1', source: source('c') },
    { version: '0.4.0', source: source('b') },
    { version: '0.4.1', source: { type: 'npm' } },
    { version: '0.3.9', source: source('d') },
  ])
  assert.deepEqual(selectUpdateTarget(value, '0.3.0'), {
    latest: { version: '0.4.0', spec: spec('b') },
    blocked: null,
  })
  assert.deepEqual(selectUpdateTarget(value, '0.4.0'), { latest: null, blocked: null })
  assert.deepEqual(selectUpdateTarget(value, '0.5.0-rc.1'), { latest: null, blocked: null })
})

test('update target falls back to prereleases and preserves a package path', () => {
  const value = manifest([
    { version: '0.5.0-rc.1', source: source('c', 'plugins/curator') },
    { version: '0.4.0', source: { type: 'git', url: 'x', commit: 'short' } },
  ])
  assert.deepEqual(selectUpdateTarget(value, '0.4.0-rc.1'), {
    latest: { version: '0.5.0-rc.1', spec: spec('c', 'plugins/curator') },
    blocked: null,
  })
  assert.deepEqual(selectUpdateTarget(value, '0.4.0-rc.1', {
    source: `github:strongterman-hub/dsh-without-waiting-for-compaction#${commit('a')}&path:/plugins/curator`,
  }), {
    latest: { version: '0.5.0-rc.1', spec: spec('c', 'plugins/curator') },
    blocked: null,
  })
})

test('update target refuses a different Git origin or package directory', () => {
  const value = manifest([{ version: '0.5.0', source: source('b', 'plugins/curator') }])
  assert.deepEqual(selectUpdateTarget(value, '0.4.0', {
    source: `git+${repository}#${commit('a')}&path:/other`,
  }), {
    latest: null,
    blocked: { reason: 'origin', version: '0.5.0' },
  })
  assert.deepEqual(selectUpdateTarget(value, '0.4.0', {
    source: `git+https://github.com/other/repo.git#${commit('a')}&path:/plugins/curator`,
  }), {
    latest: null,
    blocked: { reason: 'origin', version: '0.5.0' },
  })
})

test('update target skips releases incompatible with the running DSH', () => {
  const value = manifest([
    { version: '0.5.0', source: source('c'), engines: { dsh: '0.4.0' } },
    { version: '0.4.5', source: source('b'), engines: { dsh: '0.3.0-rc.2' } },
  ])
  assert.deepEqual(selectUpdateTarget(value, '0.4.0', { runtimeVersion: '0.3.0-rc.2' }), {
    latest: { version: '0.4.5', spec: spec('b') },
    blocked: null,
  })
  const incompatible = manifest([{ version: '0.5.0', source: source('c'), engines: { dsh: '0.4.0' } }])
  assert.deepEqual(selectUpdateTarget(incompatible, '0.4.0', { runtimeVersion: '0.3.0-rc.2' }), {
    latest: null,
    blocked: { reason: 'incompatible', version: '0.5.0', requirement: '0.4.0', runtimeVersion: '0.3.0-rc.2' },
  })
})

test('update target accepts a known-host Git shorthand and ignores unrelated input', () => {
  const value = manifest([{ version: '0.5.0', source: source('b') }])
  assert.deepEqual(selectUpdateTarget(value, '0.4.0', {
    source: `github:strongterman-hub/dsh-without-waiting-for-compaction#${commit('a')}`,
  }), {
    latest: { version: '0.5.0', spec: spec('b') },
    blocked: null,
  })
  const otherPlugin = { plugins: [{ name: 'another-plugin', versions: [{ version: '9.0.0', source: source('a') }] }] }
  assert.deepEqual(selectUpdateTarget(otherPlugin, '0.4.0'), { latest: null, blocked: null })
  assert.deepEqual(selectUpdateTarget(manifest([{ version: '0.5.0', source: source('a') }]), 'dev'), { latest: null, blocked: null })
  assert.deepEqual(selectUpdateTarget(null, '0.4.0'), { latest: null, blocked: null })
})
