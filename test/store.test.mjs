import assert from 'node:assert/strict'
import { copyFileSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { CuratorStore, openState } from '../index.mjs'

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'curator-checkpoint-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const path = join(dir, 'main.json')
  const state = {
    schedule: { lastStep: 7 }, goal: 'active',
    index: { experiences: {}, themes: {}, associations: {} },
    recovery: {
      id: 'review-1', goal: 'active', dialogue: [{ ref: 'dialogue:2', speaker: 'user' }],
      evidence: [['dialogue:2', ['source:2']]], records: [['source:2', { text: 'history'.repeat(50000) }]],
      view: [['view:2', { sources: ['source:2'] }]],
    },
  }
  const manifest = () => JSON.parse(readFileSync(path))
  const snapshot = kind => `${path}.${kind}-${manifest()[kind + 'Hash']}`
  return { dir, path, state, manifest, snapshot }
}

test('inline T state migrates on first write, reuses admission and index through resume and repair', t => {
  const { dir, path, state, snapshot } = fixture(t)
  writeFileSync(path, JSON.stringify(state))
  const store = new CuratorStore(path)
  const loaded = store.load()
  assert.deepEqual(loaded, state)
  assert.equal(readdirSync(dir).length, 1)
  store.save(loaded)
  const files = ['index', 'review'].map(snapshot)
  const ids = () => files.map(file => [statSync(file).ino, statSync(file, { bigint: true }).mtimeNs])
  const before = ids()
  for (let i = 0; i < 15; i++) {
    loaded.schedule.lastStep++
    loaded.pending = { enteredAt: i }
    store.save(loaded)
    assert.ok(statSync(path).size < 1024)
  }
  const resumed = new CuratorStore(path)
  const restored = resumed.load()
  assert.deepEqual(restored, loaded)
  restored.recovery.repairStage = 'review'
  resumed.save(restored)
  assert.deepEqual(new CuratorStore(path).load(), restored)
  assert.deepEqual(ids(), before)
  assert.equal(readdirSync(dir).length, 3)
  delete restored.recovery.repairStage
  restored.recovery.analysis = { current_goal: { status: 'clear' } }
  restored.recovery.offload = { offload_refs: ['view:2'] }
  restored.index = { ...restored.index, associations: { 'source:2': ['exp'] } }
  resumed.save(restored)
  assert.equal(existsSync(files[0]), false)
  assert.equal(snapshot('review'), files[1])
  assert.deepEqual(new CuratorStore(path).load(), restored)
  delete restored.recovery
  restored.ready = { units: ['view:2'] }
  resumed.save(restored)
  assert.equal(existsSync(files[1]), false)
  assert.equal(readdirSync(dir).length, 2)
  assert.deepEqual(new CuratorStore(path).load(), restored)
})

test('failed commit preserves the previous checkpoint and reclaims only its own abandoned files', t => {
  const { dir, path, state, snapshot } = fixture(t)
  const other = join(dir, 'other.json.review-' + 'a'.repeat(64))
  const store = new CuratorStore(path)
  assert.equal(store.load(), undefined)
  store.save(state)
  copyFileSync(snapshot('review'), other)
  const invalid = { ...state, index: { newer: true }, pending: { invalid: 1n } }
  assert.throws(() => store.save(invalid), /BigInt/)
  assert.equal(readdirSync(dir).length, 5)
  const resumed = new CuratorStore(path)
  const saved = resumed.load()
  assert.deepEqual(saved, state)
  resumed.save(saved)
  assert.ok(existsSync(other))
  assert.equal(readdirSync(dir).length, 4)
  assert.deepEqual(new CuratorStore(path).load(), state)
})

test('missing or damaged snapshots cannot silently reset a session', t => {
  const { path, state, snapshot, manifest } = fixture(t)
  new CuratorStore(path).save(state)
  const review = snapshot('review')
  writeFileSync(review, '{}')
  assert.throws(() => new CuratorStore(path).load(), /Corrupt Curator review/)
  unlinkSync(review)
  assert.throws(() => new CuratorStore(path).load(), { code: 'ENOENT' })
  writeFileSync(path, JSON.stringify({ ...manifest(), reviewHash: '../other' }))
  assert.throws(() => new CuratorStore(path).load(), /Invalid Curator snapshot/)
})

test('snapshot upgrade retains committed evidence and leaves legacy in-flight decisions behind', t => {
  const { path, state } = fixture(t)
  state.index.themes.subject = { name: 'Release', scope: 'QA' }
  state.ready = { units: ['v0.1'] }
  new CuratorStore(path).save(state)
  const { store, saved } = openState(path, true)
  assert.deepEqual(saved.index, state.index)
  assert.deepEqual(saved.schedule, state.schedule)
  assert.equal(saved.ready, undefined)
  assert.equal(saved.recovery, undefined)
  saved.reviewedThrough = 16
  store.save(saved)
  assert.deepEqual(openState(path, true).saved, saved)
  assert.deepEqual(openState(path, false).saved, state)
})
