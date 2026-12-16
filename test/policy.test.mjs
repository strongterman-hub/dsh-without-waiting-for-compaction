import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { Config, apply } from '../index.mjs'

const hostSource = readFileSync(new URL('../index.mjs', import.meta.url), 'utf8').replace(/\r\n/g, '\n')

test('the Context Curator master switch is a live config field', () => {
  assert.equal(Config.dict.enabled.type, 'boolean')
  assert.equal(Config.dict.enabled.meta.default, true)
  assert.equal(Config.dict.enabled.meta.volatile, true)
})

test('the master switch fences asynchronous work and offload application', () => {
  assert.match(hostSource, /const workspace = await ctx\.workingDirectory\.ensure\(agent, signal\)\n\s+if \(!isEnabled\(\)\) return next\(\)/)
  assert.match(hostSource, /for await \(const chunk of next\(\)\) \{\n\s+if \(!isEnabled\(\)\) \{/)
  assert.match(hostSource, /function applyReady\(state, before, boundary, incoming\) \{\n\s+if \(!isEnabled\(\)\) return/)
  assert.match(hostSource, /const stage = async signal => \{\n\s+signal\.throwIfAborted\(\)\n\s+if \(!isEnabled\(\)\) return/)
})

test('the master switch gates background work without unmounting the policy', async t => {
  const root = mkdtempSync(join(tmpdir(), 'context-curator-switch-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const workspace = join(root, 'workspace')
  const stateDirectory = join(root, 'state')
  mkdirSync(workspace, { recursive: true })

  let enabled = false
  let flipOnEnsure = false
  const handlers = new Map()
  const routes = []
  let ensureCalls = 0
  let nextCalls = 0
  let requestHeaderCalls = 0

  const ctx = {
    tools: { register() {} },
    sessionLogDeepSeek: { registerExclusion() {} },
    deepseekLlmApiExtensions: { register() {} },
    workingDirectory: {
      async ensure() {
        ensureCalls += 1
        if (flipOnEnsure) {
          flipOnEnsure = false
          enabled = false
        }
        return workspace
      },
      get() { return workspace },
    },
    on(name, handler) {
      const list = handlers.get(name) ?? []
      list.push(handler)
      handlers.set(name, list)
      return () => {}
    },
    inject(_names, callback) {
      callback({
        effect(effect) { effect() },
        webServer: { register(route) { routes.push(route); return () => {} } },
      })
    },
    effect(effect) { effect(); return () => {} },
    get() { return undefined },
  }

  apply(ctx, {
    enabled: { get: () => enabled },
    snapshotReview: true,
    writeLongTermMemory: true,
    stateDirectory,
    memoryDirectory: '.context-curator',
    relayReviewSession: false,
    continuousReview: false,
    stageReadyAtIdle: false,
    auditFile: undefined,
    foregroundBudgetFile: undefined,
    taskOriginFile: undefined,
  })

  assert.ok(routes.some(route => route.path === '/api/context-curator/status'))
  assert.ok(routes.some(route => route.path === '/api/context-curator/update'))
  const preStep = handlers.get('agent/pre-step')?.[0]
  assert.equal(typeof preStep, 'function')

  const signal = new AbortController().signal
  const agent = {
    id: 'agent-1',
    status: 'working',
    session: {
      id: 'session-1', seq: 0,
      requestHeader() { requestHeaderCalls += 1; return undefined },
    },
  }
  const next = async () => { nextCalls += 1 }
  const input = { agent, messages: [], turn: 1, signal }

  await preStep(input, next)
  assert.equal(ensureCalls, 0, 'the disabled switch must bypass pre-step work')
  assert.equal(nextCalls, 1)

  enabled = true
  await preStep(input, next)
  assert.equal(ensureCalls, 1, 'the enabled switch must run the pre-step path')
  assert.equal(nextCalls, 2)

  enabled = false
  await preStep(input, next)
  assert.equal(ensureCalls, 1, 'turning the switch off must stop later pre-step work')
  assert.equal(nextCalls, 3)

  requestHeaderCalls = 0
  enabled = true
  flipOnEnsure = true
  await preStep(input, next)
  assert.equal(ensureCalls, 2)
  assert.equal(nextCalls, 4)
  assert.equal(requestHeaderCalls, 0, 'turning the switch off during an awaited step must stop pre-step work')
  assert.equal(enabled, false)
})
