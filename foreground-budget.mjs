import { readFileSync, unlinkSync } from 'node:fs'
import { request } from 'node:http'

export function foregroundBudgetPacket(budgetMs, cutoffSocket) {
  if (!Number.isSafeInteger(budgetMs) || budgetMs <= 0) throw new Error('Invalid foreground budget')
  if (cutoffSocket == null) return { budget_ms: budgetMs }
  if (typeof cutoffSocket !== 'string' || !/^\/tmp\/dsh-score-[a-z0-9_]+\/seal\.sock$/.test(cutoffSocket)) {
    throw new Error('Invalid trial cutoff socket')
  }
  return { budget_ms: budgetMs, cutoff_socket: cutoffSocket }
}

/** Arm one foreground turn's budget on the SDK's monotonic clock. */
export function mountForegroundBudget(ctx, file, audit) {
  const active = new Map()
  ctx.on('session/event', (session, event) => {
    if (session.id !== 'main') return
    if (event.type === 'turn/start') {
      if (active.has(session)) throw new Error('Overlapping foreground budgets')
      const { budget_ms, cutoff_socket } = JSON.parse(readFileSync(file, 'utf8'))
      unlinkSync(file)
      const packet = foregroundBudgetPacket(budget_ms, cutoff_socket)
      const agent = ctx.agents.get(session.id)
      if (agent?.session !== session) throw new Error('Foreground session is unavailable')
      const state = { agent, turn: event.data.turn, remaining: packet.budget_ms, socket: packet.cutoff_socket }
      active.set(session, state)
      audit('foreground_budget_started', { session: session.id, turn: state.turn, budget_ms: packet.budget_ms })
      run(state)
    }
    if (event.type === 'turn/end') {
      const state = active.get(session)
      if (state?.turn !== event.data.turn) return
      clearTimeout(state.timer)
      fence(state)
      active.delete(session)
    }
  })
  ctx.on('dispose', () => {
    for (const state of active.values()) clearTimeout(state.timer)
    active.clear()
  })

  function run(state) {
    state.started = performance.now()
    state.timer = setTimeout(() => {
      charge(state)
      if (state.remaining > 0) return run(state)
      expire(state)
    }, Math.min(Math.ceil(state.remaining), 2 ** 31 - 1))
  }

  function charge(state) {
    clearTimeout(state.timer)
    state.remaining -= performance.now() - state.started
    state.started = undefined
  }

  function expire(state) {
    audit('foreground_budget_expired', { session: state.agent.session.id, turn: state.turn })
    fence(state)
    state.agent.cancel({ kind: 'user' })
  }

  function fence(state) {
    if (!state.socket || state.fenceSent) return
    state.fenceSent = true
    const fields = { session: state.agent.session.id, turn: state.turn }
    const failed = () => audit('scoring_fence_failed', fields)
    audit('scoring_fence_requested', fields)
    const req = request({ socketPath: state.socket, path: '/cutoff', method: 'POST',
      headers: { 'content-length': 0 },
    }, response => {
      if (response.statusCode === 200) response.once('end', () => audit('scoring_fence_ready', fields))
      else failed()
      response.resume()
    })
    req.setTimeout(12000, () => req.destroy(new Error('Trial cutoff did not respond')))
    req.once('error', failed)
    req.end()
  }

  return {
    pause(agent) {
      const state = active.get(agent.session)
      if (state?.started === undefined) return
      charge(state)
      if (state.remaining <= 0) expire(state)
    },
    resume(agent) {
      const state = active.get(agent.session)
      if (state && state.remaining > 0 && state.started === undefined) run(state)
    },
  }
}
