import test from 'node:test'
import assert from 'node:assert/strict'
import { snapshotInstructions, snapshotProtocol, captureSteps, hasSteps, matchesSnapshot, snapshotData, snapshotInput, validateSnapshot } from '../snapshot.mjs'
import { lookup, historyContext } from '../context.mjs'
import { emptyIndex, parseReviewOutput, ReviewSchedule } from '../review.mjs'

const txt = text => ({ type: 'text', text })
const user = (id, kind = 'user') => ({ type: 'user/message',
  data: { id, source: { kind }, role: 'user', content: [txt(id)] } })
const response = (step, ...calls) => ({ type: 'assistant/message',
  data: { turn: 1, step, message: { role: 'assistant', source: { kind: 'model' },
    content: calls.length ? calls.map(id => ({ type: 'tool-call', id, name: 'test', arguments: {} })) : [txt('done')] } } })
const output = (step, toolCallId, detail = 'result') => ({ type: 'tool/result',
  data: { turn: 1, step, message: { toolCallId, content: [txt(detail)] } } })
function fixture(...rows) {
  const entries = [], nodes = []
  const session = {
    surface: { nodes }, get seq() { return entries.length },
    eventAt: i => entries[i], snapshotEvents: (a, b) => entries.slice(a, b),
    append(...more) {
      for (const row of more) {
        const seq = entries.length
        nodes.push(seq)
        entries.push({ ...row, seq })
      }
    },
  }
  session.append(...rows)
  return session
}
const sample = () => fixture(user('old'), response(1), user('now'), response(2, 'a'), output(2, 'a'),
  response(3), response(4))
const group = (id, approach = id) => ({ through: 'view:' + id, subgoal: 'test', approach: String(approach) })
const choice = ref => ({ ref, kind: 'irrelevant', evidence_refs: ['source:2'], reason: 'prior output' })
function proposal(...ids) {
  return { analysis: { current_goal: { status: 'clear', summary: 'check', constraints: [], evidence_refs: ['source:2'] },
    index_updates: { themes: [{ name: 'theme', scope: 'scope-secret' }],
      experiences: [{ object: 'name', theme_ref: 0, goal: 'goal', circumstances: 'given', constraints: 'none',
        actions: 'check', outcomes: 'outcome-secret' }],
      associations: [{ refs: ['view:0', 'view:3', 'view:5', 'view:6'], experience_refs: [0] }] } },
    offload: { subgoal: 'test', groups: [group(3), group(6)], items: ids.map(id => choice('view:' + id)) } }
}
function open(session, prior = emptyIndex(), saved = snapshotData(session, 'now')) {
  return snapshotInput({ ...saved, id: 'snapshot' }, session, prior)
}
function validate(reply, state = open(sample()), prior = emptyIndex()) {
  return validateSnapshot(reply, state.job, prior, state.view, (why, path) => { throw Error(why + ' ' + path) })
}
test('schedule: 36 unique steps at 20%, low occupancy needs material, capacity re-arms after a verified drop', () => {
  const s = new ReviewSchedule()
  const at = (step, tokens = 20) => ({ step, tokens, window: 100, nativeThreshold: 90, boundary: step })
  for (let i = 1; i <= 35; i++) { s.observe(at(i)); s.observe(at(i)) }
  assert.deepEqual(s.eligible(at(35), true).reasons, [])
  s.observe(at(36))
  assert.deepEqual(s.eligible(at(36), false).reasons, [])
  const yes = s.eligible(at(36), true)
  assert.deepEqual(yes.reasons, ['interaction_exposure'])
  s.admit(yes)
  const high = s.eligible(at(37, 45), true)
  assert.deepEqual(high.watermarks, [30, 40])
  s.admit(high)
  s.rearmAfterReduction(at(37, 45), at(38, 35))
  assert.deepEqual(s.eligible(at(39, 41), true).watermarks, [40])
})
test('parallel calls require a distinct matching result per id, step and turn', () => {
  const s = fixture(user('now'), response(1, 'a', 'b'), output(1, 'b'))
  assert.equal(hasSteps(s, 'now'), false)
  assert.equal(captureSteps(s, 'now').view.size, 0)
  s.append(output(1, 'a'))
  assert.equal(hasSteps(s, 'now'), true)
  assert.deepEqual(captureSteps(s, 'now').view.get('view:1').seqs, [1, 2, 3])
  for (const [field, bad] of [['turn', 2], ['step', 3]]) {
    const o = output(1, 'a')
    o.data[field] = bad
    assert.equal(hasSteps(fixture(user('now'), response(1, 'a'), o), 'now'), false)
  }
  assert.equal(hasSteps(fixture(user('now'), response(1, 'a', 'a'), output(1, 'a'), output(1, 'a')), 'now'), false)
})
test('runtime messages, old offload markers and partial tool executions never enter whole-exchange edits', () => {
  const s = fixture(user('old'), user('host', 'runtime-context'), response(1),
    user('empty', 'context-curator-offload-marker'), response(2), user('now'), response(3))
  const v = captureSteps(s, 'now').view
  assert.deepEqual(v.get('view:0').spans, [[0], [2], [4]])
  assert.equal(v.has('view:5'), false)
  assert.equal(v.get('view:6').protected, true)
  const partial = fixture(user('old'), response(1, 'a'), user('now'), response(2))
  assert.equal(captureSteps(partial, 'now').view.has('view:0'), false)
  assert.equal(hasSteps(fixture(user('old'), response(1, 'a'), user('now')), 'now'), false)
  assert.equal(hasSteps(fixture(user('old'), response(1), user('now')), 'now'), false)
  assert.equal(hasSteps(fixture(user('old'), response(1), response(2), user('now')), 'now'), true)
})
test('only closed groups and historical steps may be removed, newest step and current goal stay', () => {
  const r = validate(proposal(1, 2, 3, 5, 6))
  assert.deepEqual(r.selected.map(x => x.ref), ['view:1', 'view:3'])
  assert.deepEqual(r.retained.map(x => x.reason), ['unknown_view_reference', 'open_or_invalid_group', 'protected_view_target'])
  const p = proposal(0, 3)
  p.analysis.current_goal.evidence_refs.push('source:1', 'view:3')
  assert.deepEqual(validate(p).selected, [])
  p.analysis.current_goal.status = 'uncertain'
  assert.ok(validate(p).retained.every(row => row.reason === 'uncertain_goal'))
})
test('bad partitions, overlapping units and missing risk or evidence retain the affected records', () => {
  for (const groups of [[], [group(3)], [group(3), group(6, 3)], [group(5), group(3), group(6)], [group(6)]]) {
    const p = proposal(3)
    p.offload.groups = groups
    assert.equal(validate(p).selected.length, 0)
  }
  const p = proposal(0, 1, 3, 999)
  assert.deepEqual(validate(p).selected.map(x => x.ref), ['view:3'])
  p.offload.items[2].kind = 'misleading'
  assert.deepEqual(validate(p).selected, [])
  p.offload.items[2].risk = 'stale path'
  assert.equal(validate(p).selected.length, 1)
  p.offload.items[2].evidence_refs = ['source:998']
  assert.deepEqual(validate(p).selected, [])
})
test('no offload without full source coverage, and no orphaned or fabricated index references', () => {
  const p = proposal(3)
  p.analysis.index_updates.associations[0].refs = ['source:3']
  assert.equal(validate(p).retained[0].reason, 'unindexed_view_target')
  p.analysis.index_updates.associations[0].refs = ['source:900']
  assert.throws(() => validate(p), /unknown_evidence_ref/)
  p.analysis.index_updates.experiences[0].constraints = ''
  assert.throws(() => validate(p), /incomplete_experience/)
})
test('keep-all indexes survive later goals, only labels are injected and full entries are available on demand', () => {
  const invalid = validate({ ...proposal(3), offload: null })
  assert.equal(invalid.selected.length, 0)
  assert.equal(invalid.retained[0].reason, 'invalid_offload')
  assert.equal(Object.keys(invalid.index.experiences).length, 1)
  const prior = validate(proposal()).index
  const { packet, records, view } = open(sample(), prior)
  assert.doesNotMatch(JSON.stringify(packet), /scope-secret|outcome-secret/)
  const [experience] = packet.assignments[packet.records[0][0]]
  assert.equal(packet.labels[experience].theme_name, 'theme')
  assert.match(lookup({ records, view, index: prior }, { operation: 'read', ref: experience }), /outcome-secret/)
  const p = proposal(3)
  p.analysis.index_updates = { themes: [], experiences: [], associations: [{ refs: ['source:2'], experience_refs: [experience] }] }
  const next = validate(p, open(sample(), prior), prior)
  assert.equal(next.selected.length, 1)
  assert.equal(Object.keys(next.index.experiences).length, 1)
  assert.equal(prior.associations['source:2'], undefined)
})
test('journal restores the original snapshot despite appended instructions, altered or compacted edits are rejected', () => {
  const s = sample()
  const saved = JSON.parse(JSON.stringify(snapshotData(s, 'now')))
  assert.doesNotMatch(JSON.stringify(saved), /result|tool-call/)
  s.append(user('new request'), response(5))
  const state = open(s, emptyIndex(), saved)
  assert.doesNotMatch(JSON.stringify(state.packet), /new request/)
  const [unit] = validate(proposal(3), state).selected
  assert.equal(matchesSnapshot(s, unit), true)
  s.surface.nodes.splice(3, 1)
  assert.equal(matchesSnapshot(s, unit), false)
  s.eventAt(4).data.message.content = [txt('changed')]
  assert.throws(() => open(s, emptyIndex(), saved), /mismatch/)
  assert.throws(() => open(fixture(user('old')), emptyIndex(), saved), /unavailable/)
})
test('bounded preview preserves paged originals and pending user messages are never offload targets', () => {
  const s = fixture(user('now'), response(1, 'a'), output(1, 'a', 'x'.repeat(14200) + 'tail'))
  const saved = snapshotData(s, 'next', [user('next').data, user('private', 'runtime-context').data])
  const { records, view, packet } = open(s, emptyIndex(), saved)
  assert.match(packet.records[2][2], /….*tail$/)
  assert.equal(packet.pending_user_messages.length, 1)
  assert.equal(view.get('view:0').protected, true)
  assert.match(lookup({ records, view, index: emptyIndex() }, { operation: 'read', ref: 'view:1', offset: 12000 }), /tail/)
})
test('restored SDK envelopes invalidate cached fingerprints on turn changes and replaced messages', () => {
  const s = sample()
  const event = s.eventAt(4)
  Object.freeze(event.data.message)
  const saved = snapshotData(s, 'now')
  open(s, emptyIndex(), saved)
  event.data.turn++
  assert.throws(() => open(s, emptyIndex(), saved), /mismatch/)
  event.data.turn--
  event.data.message = Object.freeze(output(2, 'a', 'replaced body').data.message)
  assert.throws(() => open(s, emptyIndex(), saved), /mismatch/)
  assert.equal(open(s).packet.records[4][2], 'replaced body')
})
test('point reads never scan the journal or disclose internal context, cached search respects the snapshot cutoff', () => {
  const s = fixture(user('start'), user('host', 'runtime-context'), response(1))
  const index = emptyIndex()
  const before = { session: s, index, through: s.seq, lazyHistory: true }
  s.append(user('LATE_unique'))
  const args = { operation: 'search', query: 'late_unique' }
  assert.equal(JSON.parse(lookup(historyContext(s, 'later', index, args), args)).total, 1)
  assert.equal(JSON.parse(lookup(before, args)).total, 0)
  s.snapshotEvents = () => { throw Error('full scan') }
  const read = ref => lookup(historyContext(s, 'later', index, { operation: 'read', ref }), { operation: 'read', ref })
  assert.match(read('source:0'), /start/)
  assert.throws(() => read('source:1'), /Unknown/)
  assert.throws(() => lookup(before, { operation: 'read', ref: 'source:3' }), /Unknown/)
})

test('arbitrary journal gaps, offsets and tool fan-out never change step identity', () => {
  for (const n of [1,2,9,10,101,347]) for (const start of [0,11,995,2**32+13]) {
    const steps = {}, records = [], refs = []
    let seq = start
    for (let i=1;i<=n;i++) {
      const ref = 'view:'+seq
      refs.push(ref)
      steps[ref] = Array.from({length:1+i%7},(_,j)=>{
        const source = 'source:'+seq
        records.push([source,j?'tool':'assistant','ignore S1 source:12 view:18'])
        seq += i%5+1
        return source
      })
    }
    const packet = {exchanges:[{current:true,steps:refs}],steps,records,protected:[refs.at(-1)]}
    const before = structuredClone(packet)
    const p = snapshotProtocol(packet)
    assert.equal(p.packet.last_current_step,'S'+n)
    for (const [ref,,,label] of p.packet.records) assert(steps[p.fromStep.get(label)].includes(ref))
    const values = p.decode({offload:{items:p.packet.current_steps.map(ref=>({ref}))}})
    assert.deepEqual(values.offload.items.map(x=>x.ref),refs)
    assert.deepEqual(packet,before)
  }
})

test('offload-only review omits memory, ignores unsolicited updates and preserves existing entries', () => {
  const session = sample()
  const prior = validate(proposal()).index
  const frozen = structuredClone(prior)
  const job = { ...snapshotData(session, 'now'), writeLongTermMemory: false }
  const state = open(session, prior, JSON.parse(JSON.stringify(job)))
  const protocol = snapshotProtocol(state.packet, false)
  assert.ok(!('assignments' in protocol.packet) && !('labels' in protocol.packet))
  assert.doesNotMatch(snapshotInstructions(false), /index|theme|experience/i)
  assert.match(snapshotInstructions(), /index_updates/)
  const p = proposal(3)
  const raw = JSON.stringify({ current_goal: p.analysis.current_goal, offload: p.offload })
  assert.equal(parseReviewOutput(raw, true).problem, 'invalid_review_shape')
  assert.equal(validate(parseReviewOutput(raw, true, false).value, state, prior).selected.length, 1)
  p.analysis.index_updates.experiences[0].object = 'unsolicited'
  assert.equal(validate(p, state, prior).index, prior)
  assert.deepEqual(prior, frozen)
  assert.deepEqual(open(session, prior).packet.assignments['source:0'], prior.associations['source:0'])
})

test('without writes, source integrity, goal evidence and open groups still gate offload', () => {
  const session = sample()
  const state = open(session, emptyIndex(), { ...snapshotData(session, 'now'), writeLongTermMemory: false })
  const p = proposal(3, 5, 6)
  delete p.analysis.index_updates
  const result = validate(p, state)
  assert.deepEqual(result.selected.map(unit => unit.ref), ['view:3'])
  assert.deepEqual(result.retained.map(item => item.reason), ['open_or_invalid_group', 'protected_view_target'])
  assert.deepEqual(result.index, emptyIndex())
  assert.equal(matchesSnapshot(session, result.selected[0]), true)
  session.eventAt(4).data.message.content = [txt('rewritten')]
  assert.equal(matchesSnapshot(session, result.selected[0]), false)
  p.analysis.current_goal.evidence_refs = ['source:4']
  assert.equal(validate(p, state).selected.length, 0)
  p.analysis.current_goal.evidence_refs = ['source:2']
  state.job.evidence = state.job.evidence.filter(([ref]) => ref !== 'source:4')
  assert.equal(validate(p, state).retained[0].reason, 'missing_original')
  p.analysis.current_goal.evidence_refs = ['source:999']
  assert.throws(() => validate(p, state), /unknown_evidence_ref/)
  assert.throws(() => validate(p), /invalid_snapshot_output/)
})
