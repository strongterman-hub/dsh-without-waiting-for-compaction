import { toolPairingBalancedAfter, toolPairingBalancedBefore } from '@deepseek-ai/dsh-compaction'
import { defineTool } from '@deepseek-ai/dsh-tools'

export const OFFLOAD_MARKER = 'context-curator-offload-marker'

function isOffloadMarker(event) {
  return event?.type === 'user/message' && event.data.source.kind === OFFLOAD_MARKER
}

function sourceRecord(event) {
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
    if (!['user/message', 'assistant/message', 'tool/result'].includes(event.type)) continue
    if (event.type === 'user/message') {
      if (event.data.source.kind !== 'user') continue
      origin = event.seq
    }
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
      const context = getContext(execution.agent)
      if (!context) throw new Error('Conversation history is unavailable for this session')
      return lookup(context, args)
    },
  }))
}

function lookup({ view, records, index }, { operation, ref, query, offset = 0 }) {
  if (!Number.isSafeInteger(offset) || offset < 0) throw new Error('Offset must be a nonnegative integer')
  if (operation === 'read') {
    const experience = Object.hasOwn(index.experiences, ref) ? index.experiences[ref] : undefined
    const theme = Object.hasOwn(index.themes, ref) ? index.themes[ref] : undefined
    const record = records.get(ref) ?? theme ?? (experience && {
      ...experience,
      sources: Object.entries(index.associations).filter(([, ids]) => ids.includes(ref)).map(([source]) => source),
    })
    if (!record) throw new Error('Unknown context reference')
    const value = JSON.stringify(record)
    const end = Math.min(value.length, offset + 12000)
    return JSON.stringify({ ref, fragment: value.slice(offset, end), next_offset: end < value.length ? end : null })
  }
  if (operation === 'list') {
    const entries = [...view.values()].map(({ ref, sources, protected: keep }) => ({ ref, sources, protected: keep }))
    return JSON.stringify({ entries: entries.slice(offset, offset + 40), total: entries.length })
  }
  if (operation === 'search' && typeof query === 'string' && query.trim()) {
    const needle = query.toLowerCase()
    const entries = [...Object.entries(index.experiences), ...[...records].filter(([id]) => id.startsWith('source:')),
      ...Object.entries(index.themes)]
    const matches = entries.filter(([, record]) => JSON.stringify(record).toLowerCase().includes(needle))
    return JSON.stringify({ matches: matches.slice(offset, offset + 20).map(([ref, record]) => ({ ref, preview: JSON.stringify(record).slice(0, 500) })), total: matches.length })
  }
  throw new Error('Choose list, read, or search with a query')
}
