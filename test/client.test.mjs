import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import vm from 'node:vm'

const clientSource = readFileSync(new URL('../client.js', import.meta.url), 'utf8').replace(/\r\n/g, '\n')

function loadClient(options = {}) {
  let registration
  vm.runInNewContext(clientSource, {
    window: { __ModuleLoader__: { load(value) { registration = value } } },
    document: { querySelector: () => ({}), createElement: () => ({}), head: { appendChild() {} } },
    URLSearchParams,
    ...options,
  })
  const client = registration.factory(name => {
    if (name === 'react' || name === 'react-dom') return {}
    throw new Error(`unexpected require: ${name}`)
  })
  return { registration, client }
}

test('client module registers and waits for the plugin-manager Remote', () => {
  const { registration, client } = loadClient()
  assert.equal(registration.id, 'dsh-without-waiting-for-compaction')
  assert.equal(typeof client.apply, 'function')
  assert.deepEqual(Array.from(client.inject), ['locale', 'slots', 'configForms', 'remote', 'remote.pluginManager'])
})

test('client module refreshes stale injected styles after a plugin update', () => {
  const style = { textContent: 'stale styles', dataset: {} }
  const { client } = loadClient({
    document: {
      querySelector: selector => selector === 'style[data-dsh-context-curator-policy]' ? style : null,
      createElement: () => { throw new Error('the existing style element should be reused') },
      head: { appendChild() {} },
    },
  })
  const ctx = {
    locale: { bind: () => key => key, register: () => () => {} },
    effect: effect => { effect(); return () => {} },
    configForms: { get: () => ({}), whileServed: (_ids, effect) => effect() },
    slots: {
      inject: (_name, effect) => { effect(); return () => {} },
      register: () => () => {},
    },
  }
  client.apply(ctx)
  assert.notEqual(style.textContent, 'stale styles')
  assert.match(style.textContent, /\.dsh-context-curator-policy-trigger/)
  assert.match(style.textContent, /\.dsh-context-curator-metrics/)
})

test('client update check uses the workspace route and can ask the plugin manager to update', async () => {
  const calls = []
  const sourceSpec = `git+https://github.com/strongterman-hub/dsh-without-waiting-for-compaction.git#${'a'.repeat(40)}`
  const pluginManager = {
    async listBundles(options) {
      calls.push(['listBundles', options])
      return {
        ok: true,
        value: [{ name: 'dsh-without-waiting-for-compaction', version: '0.3.0', update: 'git', source: sourceSpec }],
      }
    },
    async updateBundle(...args) {
      calls.push(['updateBundle', ...args])
      return {
        ok: true,
        value: {
          from: '0.3.0', to: '0.4.0', step: 'install',
          result: { changed: true, application: 'applied', stage: 'install', target: 'dsh-without-waiting-for-compaction' },
        },
      }
    },
  }
  const fetchCalls = []
  const { client } = loadClient({
    crypto: { randomUUID: () => 'request-1' },
    fetch: async (url, init) => {
      fetchCalls.push([url, init])
      return {
        ok: true,
        json: async () => ({
          installed: '0.3.0',
          latest: {
            version: '0.4.0',
            spec: `git+https://github.com/strongterman-hub/dsh-without-waiting-for-compaction.git#${'a'.repeat(40)}`,
          },
        }),
      }
    },
  })
  const registrations = []
  const ctx = {
    locale: { bind: () => key => key, register: () => () => {} },
    effect: effect => { effect(); return () => {} },
    configForms: { get: () => ({}), whileServed: (_ids, effect) => effect() },
    slots: {
      inject: (_name, effect) => { effect(); return () => {} },
      register: definition => { registrations.push(definition); return () => {} },
    },
    get: name => name === 'remote.pluginManager' ? pluginManager : undefined,
  }
  client.apply(ctx)
  const activity = registrations.find(definition => definition.name === 'conversation.input.activity')
  assert.ok(activity)
  const { updater } = activity.inject()
  const state = await updater.check()
  assert.equal(state.status, 'ready')
  assert.equal(state.installed, '0.3.0')
  assert.equal(state.latest.version, '0.4.0')
  assert.equal(state.updatable, true)
  const requested = new URL(fetchCalls[0][0], 'http://localhost')
  assert.equal(requested.pathname, '/api/context-curator/update')
  assert.equal(requested.searchParams.get('installed'), '0.3.0')
  assert.equal(requested.searchParams.get('source'), sourceSpec)
  const answer = await updater.update(state)
  assert.equal(answer.ok, true)
  assert.equal(calls[0][0], 'listBundles')
  assert.equal(calls[0][1].names[0], 'dsh-without-waiting-for-compaction')
  assert.equal(calls[1][0], 'updateBundle')
  assert.equal(calls[1][1], 'dsh-without-waiting-for-compaction')
  assert.equal(calls[1][2], '0.4.0')
  assert.equal(calls[1][3].spec, state.latest.spec)
  assert.equal(calls[1][3].requestId, 'request-1')
})

test('the policy panel exposes the live master switch and a paused trigger', () => {
  assert.match(clientSource, /enabled: value\.enabled !== false/)
  assert.match(clientSource, /path: \["enabled"\]/)
  assert.match(clientSource, /enableLabel: "Enable Context Curator"/)
  assert.match(clientSource, /enableLabel: "启用上下文管家"/)
  assert.match(clientSource, /className: "dsh-context-curator-master"/)
  assert.match(clientSource, /"aria-checked": savedValues\.enabled/)
  assert.match(clientSource, /"aria-busy": savingEnabled/)
  assert.match(clientSource, /"aria-busy": savingMemory/)
  assert.match(clientSource, /const \[masterError, setMasterError\] = React\.useState\(""\)/)
  assert.doesNotMatch(clientSource, /disabled: !snapshot\.writable \|\| savingEnabled/)
  assert.doesNotMatch(clientSource, /disabled: !snapshot\.writable \|\| savingMemory/)
  assert.doesNotMatch(clientSource, /disabled: !snapshot\.writable \|\| !savedValues\.enabled/)
  assert.match(clientSource, /memoryPaused: "已保存。重新启用上下文管家后生效。"/)
  assert.match(clientSource, /triggerPaused: "已暂停"/)
  assert.match(clientSource, /savedValues\.enabled \? .*is-paused/)
  assert.match(clientSource, /querySelector\("\.dsh-context-curator-master \.dsh-context-curator-switch:not\(:disabled\)"\)/)
  assert.match(clientSource, /querySelector\("\.dsh-context-curator-policy-close"\)/)
})
