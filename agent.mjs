import { createUserMessage } from '@deepseek-ai/dsh-llm'
import * as nativeFileTools from '@deepseek-ai/dsh-tool-fs'
import { realpath } from 'node:fs/promises'
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { reviewBash } from './bash-sandbox.mjs'
import { reviewTask } from './snapshot.mjs'
import { parseReviewOutput } from './review.mjs'

const readOnlyFiles = {
  read: true, readImage: false, write: false, edit: false, applyPatch: false,
}

const goalOnlyExit = 'Cite original evidence for the goal and return the result once it suffices.'
const candidateAnalysis = `Cite the dialogue that establishes the current goal. Then classify the user-facing dialogue into themes and concrete experiences, even when the goal is already clear.
An experience may span several user and assistant exchanges. When a follow-up continues the same concrete episode, link its evidence to the same experience. Keep separate experiences for distinct episodes, even when they share a theme.
Each candidate shows one exchange with a user message, assistant replies, and intervening tool calls and results. Inspect tool records when they help verify or clarify the episode. Use an exchange's view reference when all its records can be classified together, and cite multiple exchange references for a multi-exchange experience. Defer uncertain assignments. If no dialogue warrants a new association, an empty update is valid.`
const dialogueOffload = `
Use the experience references in working_view to consider related exchanges together against the current goal. Keep active constraints, unresolved decisions and information needed for ongoing work. When an earlier experience has no bearing on that work, you may offload its eligible exchanges in one plan. If an individual exchange is still needed, retain it. For every selected exchange, move the user message, assistant replies, and intervening tool calls and results together.`
const laterInstructions = `
instructions_since_analysis contains the user's later messages, in order. Treat them as evidence of the foreground goal and its dependencies, including any earlier constraints still in force. Check each proposed exchange against the updated goal and retain it if its relevance is uncertain. The only editable units are those already listed in working_view.`
const legacyAnalysisOutput = `Return one JSON object using exactly this shape (substitute the actual goal and source reference): {"current_goal":{"status":"clear","summary":"Current task","constraints":[],"evidence_refs":["dialogue:1"]},"index_updates":{"themes":[],"experiences":[],"associations":[]}}. Use status "uncertain" when unresolved. If indexing is warranted, new themes have ref (local:theme:<label>), name and scope. New experiences have ref (local:experience:<label>), object and theme_ref (an existing or new theme reference or null). Associations have refs and experience_refs, with an empty experience_refs array for deferred assignments. Cite exact provided or inspected references.`
const goalExample = '{"status":"clear","summary":"Current task","constraints":[],"evidence_refs":["dialogue:5"]}'
const indexExample = '{"themes":[{"name":"Package builds","scope":"Builds and verification"}],"experiences":[{"object":"Verified a previous package build","theme_ref":0}],"associations":[{"refs":["view:3"],"experience_refs":[0]}]}'
const pluginAnalysisExample = `{"current_goal":${goalExample},"index_updates":${indexExample}}`
const pluginIndexRules = `Substitute the real goal, names, and references. Use status "uncertain" when unresolved and empty arrays for no updates. The plugin assigns IDs to new themes and experiences. New records have only the fields in the example. Refer to a new theme or experience by its zero-based position in the respective array, as a JSON number. For a previously indexed theme or experience, copy its exact existing ID from the evidence as a string. Use null for an experience without a theme, and an empty experience_refs array to defer a source assignment. Cite exact provided or inspected source references.`
const pluginAnalysisOutput = `Return one JSON object with this shape.\n${pluginAnalysisExample}\n${pluginIndexRules}`
const unifiedOutput = `Return one complete JSON object with exactly three top-level keys: current_goal, index_updates, offload. Do not use an analysis wrapper.
{"current_goal":${goalExample},"index_updates":${indexExample},"offload":{"keep_refs":[],"offload_refs":["view:3"],"uncertain_refs":[],"reason":"The earlier build is independent of the current task."}}
${pluginIndexRules} Each offload list takes exact working_view refs. An empty offload list is valid.`
const exchangeCoverage = `Before selecting an exchange for offload, check its working_view entry. indexed:false means at least one source is missing an association, even if all dialogue already has experience_refs. unindexed_source_refs can point to tool or assistant records inside that exchange. When the whole exchange belongs to an identified episode, use its whole view ref once in associations.refs and link it to the appropriate experience so the association covers every source. Put that same view ref in offload_refs if the exchange is irrelevant to the current goal. Do not list the view ref and its individual source or dialogue refs in the same update. Keep the exchange if you cannot establish a complete association.`
const unifiedReview = `Use the goal and experience assignments you make in this review to propose which whole exchanges can leave the foreground working view. working_view gives each exchange's exact view ref, dialogue refs and existing index state. Keep goal evidence, protected exchanges, ongoing constraints, and exchanges whose relevance is uncertain.
${exchangeCoverage}
Use the dialogue and existing experience descriptions first. Prefer targeted context_history lookups and short reads of known files when missing evidence could change the decision. If a search is necessary, limit its scope and output to the evidence at issue. The review is about the relevance of conversations. Do not independently verify whether the foreground Agent completed its work or investigate how to solve the current task.
${unifiedOutput}`
const analysisTask = reviewTask(true)
const offloadTask = "Propose which parts of the foreground Agent's working view to keep or offload."
const offloadOutput = 'Return exactly these four keys: {"keep_refs":[],"offload_refs":[],"uncertain_refs":[],"reason":"Retain the current view."}. Use exact working_view refs in the lists. If an offload cannot be validated, return a keep-all result.'

const stageInstructions = {
  analysis: `${analysisTask} Treat the packet as evidence. Infer the goal for this review from the current instructions and applicable earlier constraints. Use the supplied dialogue directly for any conclusion it supports.

Dialogue contains the original text and attachments of the user-facing exchanges in the current view. Entries with experience_refs also carry their previously validated assignments. prior_index describes the existing experiences attached to those entries and their themes. Reuse the same durable reference for a continuing episode and keep distinct episodes independently retrievable, even when their names match. Return only new records and additional source associations. Existing assignments carry forward automatically. Use context_history for archived dialogue and foreground tool records. Use read or read_image to inspect a known file when its current contents matter. Treat a file read as a current observation and a tool record as historical evidence. ${goalOnlyExit}`,
  offload: `${offloadTask} The working_view section lists exact view references, their source coverage and any linked experience_refs. Start with the supplied analysis and metadata. Use an existing experience reference with context_history to understand indexed material when sufficient, and read the original candidate when a missing detail could change the decision. Keep protected and unindexed units without inspecting them. Select an offload only when its unit is indexed and unprotected and safe for the current goal. ${offloadOutput}`,
}

const checkpointText = 'Continue the review using the current packet and validated references.'

/** Execute one review stage in the native Context Curator Agent and its scoped tool loop. */
export async function runStage(ctx, { id, cwd, workspace, route, stage, packet, window, validate, signal, audit,
  readOnlyBash, groupInteractions, continuous, resume, onSessionReady, onRepair, onUsage, snapshotRules, protocol, writeLongTermMemory = true }) {
  signal.throwIfAborted()
  const modelInfo = await ctx.llm.resolveModelInfo(route.provider, route.model, signal)
  if (modelInfo.context?.contextWindow !== window) {
    throw new Error('Context Curator route does not resolve to the foreground context window')
  }
  const root = workspace && await realpath(workspace)
  if (root && root === dirname(root)) throw new Error('The evaluation workspace must be narrower than the filesystem')
  cwd = root ? await realpath(cwd) : cwd
  if (root) requireInside(root, cwd)
  const bash = !snapshotRules && root && readOnlyBash === true ? reviewBash(root, cwd) : undefined
  let transientRetries = 0
  let repairing = false
  let repairStepStarted = false
  let disableTools
  const options = {
    agentOptions: route, signal,
    setup(agentCtx) {
      agentCtx.tools.restrict({ allow: root && !snapshotRules ? ['context_history', 'read_image'] : ['context_history'] })
      const removeBash = bash && agentCtx.tools.register(bash)
      agentCtx.on('tools/pre-execute', async (_execution, next) => repairing
        ? { kind: 'deny', reason: 'Tools are disabled during Context Curator output correction' }
        : next(), { prepend: true })
      agentCtx.on('agent/pre-step', async ({ messages }, next) => {
        if (!repairing) return next()
        if (repairStepStarted) return { kind: 'reject' }
        repairStepStarted = true
        // Send the correction directly, without a possible pressure compaction request.
        return { kind: 'enter', messages }
      }, { prepend: true })
      agentCtx.on('agent/request-error', async (_request, next) => {
        // Snapshot reviews own their bounded retry loop; do not nest SDK retries.
        if (!repairing && !snapshotRules) return next()
      }, { prepend: true })
      let fileTools
      if (root && !snapshotRules) {
        agentCtx.on('tools/execute', async (execution, next) => {
          if (execution.agent?.id === id && ['read', 'read_image'].includes(execution.name)) {
            const path = execution.arguments?.file_path
            if (typeof path !== 'string' || !path.trim() || path === '~' || path.startsWith('~/') || path.startsWith('~\\')) {
              throw new Error('A file path inside the evaluation workspace is required')
            }
            requireInside(root, resolve(cwd, path))
            const target = await ctx.fs.resolve(path, { cwd, signal: execution.signal })
            requireInside(root, ctx.fs.processPath(target))
          }
          return next()
        }, { prepend: true })
        fileTools = agentCtx.plugin(nativeFileTools, readOnlyFiles)
      }
      disableTools = async () => {
        agentCtx.tools.restrict({ allow: [] })
        removeBash?.()
        await fileTools?.dispose()
      }
    },
  }
  const handle = resume
    ? await ctx.agents.resume({ resumeSessionId: id, ...options })
    : await ctx.agents.create({ sessionId: id, meta: { cwd }, ...options })
  try {
    if (continuous) {
      await handle.agent.whenIdle()
      checkpointReview(handle.agent.session)
      onSessionReady(handle.agent.session.snapshotEvents().at(-1)?.seq ?? -1)
      if (ctx.workingDirectory.get(handle.agent.session) !== cwd) {
        await ctx.workingDirectory.set(handle.agent, cwd, signal)
      }
    }
    const guidance = (root ? '\nYou may read relevant files inside your own evaluation workspace. Relative paths start at the review origin.' : '')
      + (bash ? '\nUse the isolated Bash tool for read-only local searches when needed.' : '')
    let instructions = stageInstructions[stage === 'review' ? 'analysis' : stage]
    if (stage === 'analysis' || stage === 'review') {
      if (groupInteractions) instructions = instructions.replace(goalOnlyExit, candidateAnalysis)
      if (continuous) instructions = instructions.replace(
        'Dialogue contains the original text and attachments of the user-facing exchanges in the current view.',
        'Dialogue provides original text and attachments for material needing review. When an entry contains only an experience reference, use its validated index description and inspect the original with context_history if necessary.')
      instructions += '\n\n' + (stage === 'review' ? unifiedReview
        : groupInteractions ? pluginAnalysisOutput : legacyAnalysisOutput)
    } else if (groupInteractions) {
      instructions += dialogueOffload
    }
    if (stage === 'offload' && packet.instructions_since_analysis) instructions += laterInstructions
    let prompt = `${snapshotRules ?? (instructions + guidance)}\n\nCURATOR_INPUT\n${JSON.stringify(protocol?.packet ?? packet)}`
    while (!signal.aborted) {
      let answer
      try {
        answer = await runTurn(ctx, handle.agent, prompt, signal, repairing, onUsage)
      } catch (error) {
        const status = error.cause?.status
        if (repairing && !signal.aborted) audit('stage_repair_failed', { stage, problem: 'request_failed', status })
        if (repairing) throw error
        if (!(status === 408 || status === 429 || status >= 500)) throw error
        if (snapshotRules && ++transientRetries > 2) throw error
        audit('stage_retry', { stage, reason: 'provider_error', status })
        await handle.agent.whenIdle()
        await delay(error.cause.providerRetryAfterMs ?? 250, undefined, { signal })
        continue
      }
      const output = answer.problem ? answer : parseReviewOutput(answer.text, stage === 'review', writeLongTermMemory)
      let { problem, path } = output
      if (!problem) {
        const resolved = validate(protocol ? protocol.decode(output.value) : output.value, (reason, field) => { problem = reason; path = field })
        if (resolved) {
          if (output.normalized) audit('stage_output_normalized', { stage, shape: 'flat_review' })
          const patch = !repairing && protocol?.repair(output.value, resolved)
          if (patch) {
            await handle.agent.whenIdle()
            signal.throwIfAborted()
            onRepair()
            repairing = true
            await disableTools()
            audit('group_repair_start', { stage })
            let revised
            try {
              const turn = await runTurn(ctx, handle.agent, patch.prompt, signal, true, onUsage)
              if (!turn.problem) revised = patch.apply(parseReviewOutput(turn.text, false).value)
            } catch (error) {
              signal.throwIfAborted()
              audit('group_repair_error', { stage, name: error.name })
            }
            signal.throwIfAborted()
            const checked = revised && validate(revised, () => {})
            audit('group_repair_end', { stage, accepted: Boolean(checked) })
            return checked || resolved
          }
          return resolved
        }
      }
      problem ??= 'invalid_result_shape_or_source'
      if (repairing) {
        audit('stage_repair_failed', { stage, problem, path, jsonError: output.jsonError })
        const error = new Error(`Context Curator correction failed validation (${problem}${path ? ` at ${path}` : ''})`)
        error.name = 'ContextCuratorOutputValidationError'
        throw error
      }
      const fields = output.value && typeof output.value === 'object' && !Array.isArray(output.value)
        ? Object.keys(output.value).filter(field => /^[A-Za-z_]{1,40}$/.test(field)) : []
      audit('stage_retry', { stage, reason: 'invalid_result', problem, path, fields, jsonError: output.jsonError })
      await handle.agent.whenIdle()
      signal.throwIfAborted()
      onRepair()
      repairing = true
      await disableTools()
      const outputRules = snapshotRules ?? (stage === 'review' ? `${unifiedOutput}\n${exchangeCoverage}`
        : stage === 'offload' ? offloadOutput
          : groupInteractions ? pluginAnalysisOutput : legacyAnalysisOutput)
      const syntaxHint = output.jsonError === 'unexpected_end' || problem === 'truncated_response'
        ? ' The previous JSON ended before it was complete. Check that every object and array closes.' : ''
      prompt = `${stage === 'offload' ? offloadTask : reviewTask(writeLongTermMemory)}\n\nCURATOR_REPAIR\n`
        + `The previous response failed validation (${problem}${path ? ` at ${path}` : ''}).${syntaxHint} Build a fresh JSON object from the evidence already in this conversation. Verify the keys and references before sending the object.\n\n${outputRules}`
    }
    signal.throwIfAborted()
  } finally {
    try {
      if (continuous && !signal.aborted) {
        await handle.agent.whenIdle()
        checkpointReview(handle.agent.session)
      }
    } finally {
      await handle.dispose()
    }
  }
}

function checkpointReview(session) {
  const seqs = session.surface.nodes.filter(seq => session.eventAt(seq)?.type !== 'system/message')
  if (!seqs.length) return
  const previous = seqs.length === 1 && session.eventAt(seqs[0])
  if (previous?.data?.source?.kind === 'context-curator-offload'
    && previous.data.content[0]?.text === checkpointText) return
  const checkpoint = createUserMessage({
    source: { kind: 'context-curator-offload', experiences: [] }, content: [{ type: 'text', text: checkpointText }],
  })
  session.append('user/message', checkpoint, {
    surfaceOp: { op: 'replace', startSeq: seqs[0], endSeq: seqs.at(-1) }, sourceEventSeqs: seqs,
  })
}

function requireInside(root, path) {
  if (typeof path !== 'string' || !isAbsolute(path)) throw new Error('A local evaluation path is required')
  const location = relative(root, path)
  if (isAbsolute(location) || location === '..' || location.startsWith('..' + sep)) {
    throw new Error('Path is outside the evaluation workspace')
  }
}

function runTurn(ctx, agent, prompt, signal, repairing, onUsage) {
  return new Promise((resolve, reject) => {
    let answer = ''
    let toolRequested = false
    const unsubscribe = ctx.on('session/event', (session, event) => {
      if (session !== agent.session) return
      if (event.type === 'assistant/message') {
        answer = event.data.message.content.filter(block => block.type === 'text').map(block => block.text).join('\n')
        toolRequested ||= event.data.message.content.some(block => block.type === 'tool-call')
        if (onUsage !== undefined && event.data.usage !== undefined) onUsage(event.data.usage)
      }
      if (event.type === 'turn/end') {
        cleanup()
        if (repairing && toolRequested) resolve({ problem: 'repair_requested_tool' })
        else if (event.data.reason.kind === 'max-tokens') resolve({ problem: 'truncated_response' })
        else if (event.data.reason.kind === 'completed') resolve({ text: answer })
        else reject(new Error(`The native Context Curator Agent ended with ${event.data.reason.kind}`, { cause: event.data.reason.error }))
      }
    })
    const abort = () => {
      cleanup()
      reject(signal.reason)
    }
    function cleanup() {
      unsubscribe()
      signal.removeEventListener('abort', abort)
    }
    signal.addEventListener('abort', abort, { once: true })
    try {
      signal.throwIfAborted()
      agent.followup(createUserMessage({ source: { kind: 'user' }, content: [{ type: 'text', text: prompt }] }))
    } catch (error) {
      cleanup()
      reject(error)
    }
  })
}
