import { toolPairingBalancedAfter, toolPairingBalancedBefore } from '@deepseek-ai/dsh-compaction'
import { defineTool } from '@deepseek-ai/dsh-tools'

export const OFFLOAD_MARKER = 'context-curator-offload-marker'

function isOffloadMarker(event) {
  return event?.type === 'user/message' && event.data.source.kind === OFFLOAD_MARKER
}

export function sourceRecord(event) {
  if (event.type === 'assistant/message' || event.type === 'user/message') {
    const message = event.type === 'assistant/message' ? event.data.message : event.data
    const content = message.content.filter(block => !['reasoning', 'thinking', 'redacted-thinking'].includes(block.type))
    return { role: message.role, kind: message.source.kind, content }
  }
  if (event.type === 'tool/result') return { role: 'tool', ...event.data }
  return { role: 'internal', kind: event.type }
}

function contextUnit(session, seqs, activeGoal) {
  const events = seqs.map(seq => session.eventAt(seq))
  const isEditable = events.every(event => event?.type === 'assistant/message' || event?.type === 'tool/result'
    || (event?.type === 'user/message' && event.data.source.kind === 'user' && event.data.id !== activeGoal))
  return {
    ref: `view:${seqs[0]}`, seqs, sources: seqs.map(seq => `source:${seq}`),
    protected: !isEditable || !toolPairingBalancedBefore(session, seqs[0]) || !toolPairingBalancedAfter(session, seqs.at(-1)),
  }
}

function interactionUnits(session, nativeUnits, origins) {
  const interactions = []
  const seen = new Set()
  const split = new Set()
  let previous
  let separated = false
  for (const unit of nativeUnits) {
    const origin = origins.get(unit.seqs[0])
    if (origin === undefined || !unit.seqs.every(seq => origins.get(seq) === origin)) {
      interactions.push({ ...unit, protected: true })
      // Runtime context and empty replacements separate spans inside the same interaction.
      if (unit.seqs.every(seq => {
        const event = session.eventAt(seq)
        return isOffloadMarker(event) || (event?.type === 'user/message' && event.data.source.kind === 'runtime-context')
      })) {
        separated = true
        continue
      }
      for (const seq of unit.seqs) {
        if (origins.has(seq)) split.add(origins.get(seq))
      }
      previous = undefined
    } else if (previous?.origin === origin) {
      previous.seqs.push(...unit.seqs)
      previous.sources.push(...unit.sources)
      previous.protected ||= unit.protected
      if (separated) previous.spans.push([...unit.seqs])
      else previous.spans.at(-1).push(...unit.seqs)
    } else {
      if (seen.has(origin)) split.add(origin)
      seen.add(origin)
      previous = { ...unit, origin, spans: [[...unit.seqs]] }
      interactions.push(previous)
    }
    separated = false
  }
  return interactions.map(({ origin, ...unit }) => ({
    ...unit,
    protected: unit.protected || unit.seqs[0] !== origin || split.has(origin),
  }))
}

export function isHistorySource(event) {
  return event.type === 'assistant/message' || event.type === 'tool/result'
    || (event.type === 'user/message' && event.data.source.kind === 'user')
}

export function captureContext(session, activeGoal, groupInteractions = false) {
  const records = new Map()
  const evidence = new Map()
  const view = new Map()
  const dialogue = []
  const nodes = session.surface.nodes
  const visible = new Set(nodes)
  const origins = groupInteractions ? new Map() : undefined
  let origin
  for (const event of session.snapshotEvents()) {
    if (!isHistorySource(event)) continue
    if (event.type === 'user/message') origin = event.seq
    if (origins && origin !== undefined) origins.set(event.seq, origin)
    const source = `source:${event.seq}`
    const record = sourceRecord(event)
    records.set(source, record)
    evidence.set(source, [source])
    if (visible.has(event.seq) && ['user', 'assistant'].includes(record.role)) {
      const ref = `dialogue:${event.seq}`
      const content = record.content.filter(block => ['text', 'image', 'file'].includes(block.type))
      if (!content.length) continue
      dialogue.push({ ref, speaker: record.role, content })
      evidence.set(ref, [source])
      records.set(ref, { role: record.role, content })
    }
  }

  const nativeUnits = []
  let start = 0
  for (let last = 0; last < nodes.length; last += 1) {
    if (last !== nodes.length - 1 && !toolPairingBalancedAfter(session, nodes[last])) continue
    nativeUnits.push(contextUnit(session, nodes.slice(start, last + 1), activeGoal))
    start = last + 1
  }
  for (const unit of origins ? interactionUnits(session, nativeUnits, origins) : nativeUnits) {
    if (unit.seqs.every(seq => isOffloadMarker(session.eventAt(seq)))) continue
    view.set(unit.ref, unit)
    evidence.set(unit.ref, unit.sources)
    records.set(unit.ref, unit.sources.map((ref, index) => ({ ref, ...sourceRecord(session.eventAt(unit.seqs[index])) })))
  }
  return { records, evidence, view, dialogue }
}

export function stillVisible(session, seqs) {
  const nodes = session.surface.nodes
  const start = nodes.indexOf(seqs[0])
  return start >= 0 && seqs.every((seq, offset) => nodes[start + offset] === seq)
    && toolPairingBalancedBefore(session, seqs[0]) && toolPairingBalancedAfter(session, seqs.at(-1))
}

export function registerHistory(ctx, getContext) {
  ctx.tools.register(defineTool({
    name: 'context_history',
    description: 'Inspect or search original conversation, tool records and indexed experiences. List shows complete working-view refs. Read expands a reference with paging.',
    parameters: {
      operation: { type: 'string', required: true, description: 'list, read, or search' },
      ref: { type: 'string', description: 'A view, source, dialogue or experience reference for read' },
      query: { type: 'string', description: 'Text to match for search' },
      offset: { type: 'number', description: 'Zero-based result or character offset' },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => [{ type: 'text', text: value }],
    },
    isConcurrencySafe: () => true,
    async execute(args, execution) {
      const context = getContext(execution.agent, args)
      if (!context) throw new Error('Conversation history is unavailable for this session')
      return lookup(context, args)
    },
  }))
}

// Each foreground Session is append-only. Restored jobs have their own frozen
// records map, so a review cannot search events that arrived after admission.
const sourceIndexes = new WeakMap()
const bucket = (text, i) => (text.charCodeAt(i - 1) * 131 + text.charCodeAt(i)) & 4095

class SourceIndex {
  rows = []
  postings = []
  cursor = 0

  add(ref, record) {
    const text = JSON.stringify(record).toLowerCase()
    const row = { ref, text, record }
    this.rows.push(row)
    for (let i = 1; i < text.length; i++) {
      const hits = this.postings[bucket(text, i)] ??= []
      if (hits.at(-1) !== row) hits.push(row)
    }
  }

  candidates(needle) {
    let hits = this.rows
    for (let i = 1; i < needle.length; i++) {
      const list = this.postings[bucket(needle, i)]
      if (!list) return []
      if (list.length < hits.length) hits = list
    }
    return hits
  }
}

function searchSources(session, records, through) {
  const owner = session ?? records
  let table = sourceIndexes.get(owner)
  if (!table || (session && session.seq < table.cursor)) {
    table = new SourceIndex()
    if (!session) {
      for (const [ref, record] of records) if (ref.startsWith('source:')) table.add(ref, record)
    }
    sourceIndexes.set(owner, table)
  }
  if (session && table.cursor < (through ?? session.seq)) {
    const end = through ?? session.seq
    for (const event of session.snapshotEvents(table.cursor, end)) {
      if (isHistorySource(event)) table.add(`source:${event.seq}`, sourceRecord(event))
      table.cursor = event.seq + 1
    }
  }
  return table
}

// DSH journals are append-only. A point read needs neither a full capture nor a text index.
export function historyContext(session, goal, index, args) {
  if (args.operation === 'search' || (args.operation === 'read' &&
      /^(?:source:\d+|experience:[a-f0-9]{24}|theme:[a-f0-9]{24})$/.test(args.ref))) {
    return { session, through: session.seq, index }
  }
  return { ...captureContext(session, goal), index }
}

export function readSource(session, through, ref) {
  if (!session || !/^source:(0|[1-9]\d*)$/.test(ref)) return
  const seq = Number(ref.slice(7))
  if (!Number.isSafeInteger(seq) || seq >= (through ?? session.seq)) return
  const event = session.eventAt(seq)
  if (event?.seq === seq && isHistorySource(event)) return sourceRecord(event)
}

const reviewPages = new WeakMap()
export function lookup(context, args) {
  const { protocol } = context
  if (!protocol || !['read', 'search'].includes(args.operation)) return lookupPage(context, args)
  // Only the same independent reviewer can have already seen this exact page.
  const { operation, ref, query, offset = 0 } = args
  if (operation === 'search' && typeof query !== 'string') return lookupPage(context, args)
  const key = JSON.stringify([operation, operation === 'read' ? ref : query.toLowerCase(), offset])
  let pages = reviewPages.get(protocol)
  if (!pages) reviewPages.set(protocol, pages = new Set())
  if (pages.has(key)) return JSON.stringify({ already_returned: true, ref, offset,
    hint: 'Use the earlier result. Keep uncertain records and finish the review.' })
  const page = lookupPage(context, args)
  pages.add(key)
  return page
}

function lookupPage({ view, records, index, session, through, lazyHistory, protocol }, { operation, ref, query, offset = 0 }) {
  if (!Number.isSafeInteger(offset) || offset < 0) throw new Error('Offset must be a nonnegative integer')
  if (operation === 'read') {
    const experience = Object.hasOwn(index.experiences, ref) ? index.experiences[ref] : undefined
    const theme = Object.hasOwn(index.themes, ref) ? index.themes[ref] : undefined
    const record = records?.get(protocol?.fromStep.get(ref) ?? ref) ?? ((!records || lazyHistory) && readSource(session, through, ref) || undefined) ?? theme ?? (experience && {
      ...experience,
      sources: Object.entries(index.associations).filter(([, ids]) => ids.includes(ref)).map(([source]) => source),
    })
    if (!record) throw new Error('Unknown context reference')
    const value = JSON.stringify(record)
    const end = Math.min(value.length, offset + 12000)
    return JSON.stringify({ ref, fragment: value.slice(offset, end), next_offset: end < value.length ? end : null })
  }
  if (operation === 'list') {
    const entries = []
    let i = 0
    for (const { ref, sources, protected: keep } of view.values()) {
      if (i++ < offset) continue
      entries.push({ ref: protocol?.toStep.get(ref) ?? ref, sources, protected: keep })
      if (entries.length === 40) break
    }
    return JSON.stringify({ entries, total: view.size })
  }
  if (operation === 'search' && typeof query === 'string' && query.trim()) {
    const needle = query.toLowerCase()
    const matches = []
    let total = 0
    const consider = (ref, record, text = JSON.stringify(record).toLowerCase()) => {
      // Verify exact substrings, including single characters and bucket collisions.
      if (!text.includes(needle)) return
      if (total++ >= offset && matches.length < 20) matches.push({ ref, preview: JSON.stringify(record).slice(0, 500) })
    }
    for (const [ref, record] of Object.entries(index.experiences)) consider(ref, record)
    for (const row of searchSources(session, records, through).candidates(needle)) {
      if (through !== undefined && Number(row.ref.slice(7)) >= through) continue
      if (records && !lazyHistory && !records.has(row.ref)) continue
      consider(row.ref, row.record, row.text)
    }
    for (const [ref, record] of Object.entries(index.themes)) consider(ref, record)
    return JSON.stringify({ matches, total })
  }
  throw new Error('Choose list, read, or search with a query')
}
