import { createHash, randomUUID } from 'node:crypto'
import { closeSync, fsyncSync, mkdirSync, openSync, readdirSync, readFileSync, realpathSync, renameSync, unlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'
import { basename, dirname, isAbsolute, join } from 'node:path'
import z from '@deepseek-ai/schemastery'
import { createUserMessage, isAgentLoopRequest } from '@deepseek-ai/dsh-llm'
import { runStage } from './agent.mjs'
import { reviewDirectory } from './task-origin.mjs'
import { captureContext, historyContext, OFFLOAD_MARKER, readSource, registerHistory, stillVisible } from './context.mjs'
import { hasSteps, matchesSnapshot, snapshotData, snapshotInput, snapshotProtocol, snapshotInstructions, validateSnapshot } from './snapshot.mjs'
import {
  analysisInput, emptyIndex, indexedExperiences, indexingCandidates, ReviewSchedule, triggerPacket, validateAnalysis, validatePlan,
  validatePlanShape,
} from './review.mjs'
import { mountForegroundBudget } from './foreground-budget.mjs'

const defaultExposureThreshold = 7.2
const defaultCapacityTriggerPercent = 30
const updatePackageName = 'dsh-without-waiting-for-compaction'
const updateIndexUrl = 'https://raw.githubusercontent.com/strongterman-hub/dsh-without-waiting-for-compaction/main/marketplace.json'
const updateIndexCacheMs = 5 * 60 * 1000
const updateIndexTimeoutMs = 15_000
const gitShorthandHosts = { github: 'github.com', gitlab: 'gitlab.com', bitbucket: 'bitbucket.org', gist: 'gist.github.com' }
let cachedDshVersion
let cachedDshVersionRead = false
let semverModule

function parseVersion(value) {
  if (typeof value !== 'string') return undefined
  const match = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/u.exec(value.trim())
  if (match === null) return undefined
  return {
    core: [Number(match[1]), Number(match[2]), Number(match[3])],
    prerelease: match[4] === undefined ? [] : match[4].split('.'),
  }
}

/** Compare two semantic versions, ignoring build metadata. */
export function compareVersions(left, right) {
  const a = parseVersion(left)
  const b = parseVersion(right)
  if (a === undefined || b === undefined) return null
  for (let index = 0; index < 3; index += 1) {
    if (a.core[index] !== b.core[index]) return a.core[index] < b.core[index] ? -1 : 1
  }
  if (a.prerelease.length === 0 && b.prerelease.length === 0) return 0
  if (a.prerelease.length === 0) return 1
  if (b.prerelease.length === 0) return -1
  for (let index = 0; index < Math.max(a.prerelease.length, b.prerelease.length); index += 1) {
    const leftPart = a.prerelease[index]
    const rightPart = b.prerelease[index]
    if (leftPart === undefined) return -1
    if (rightPart === undefined) return 1
    if (leftPart === rightPart) continue
    const leftNumeric = /^\d+$/u.test(leftPart)
    const rightNumeric = /^\d+$/u.test(rightPart)
    if (leftNumeric && rightNumeric) {
      if (Number(leftPart) !== Number(rightPart)) return Number(leftPart) < Number(rightPart) ? -1 : 1
    } else if (leftNumeric) {
      return -1
    } else if (rightNumeric) {
      return 1
    } else {
      return leftPart < rightPart ? -1 : 1
    }
  }
  return 0
}

/** Build the pinned Git spec that pluginManager.updateBundle accepts for a marketplace entry. */
function updateSpec(source) {
  if (source?.type !== 'git' || typeof source.url !== 'string'
    || typeof source.commit !== 'string' || !/^[0-9a-f]{40}$/iu.test(source.commit)) return undefined
  return `git+${source.url}#${source.commit}${source.path ? `&path:/${source.path}` : ''}`
}

/** The repository directory a pinned Git spec installs from, compared across pnpm's saved forms. */
function gitOrigin(spec) {
  if (typeof spec !== 'string') return undefined
  const value = spec.trim()
  const hash = value.indexOf('#')
  if (hash === -1) return undefined
  const base = value.slice(0, hash)
  if (!(/^(?:github|gitlab|bitbucket|gist):/iu.test(base) || /^git(?:\+[a-z]+)?:\/\/|^git@[^:]+:/iu.test(base)
    || /^https?:\/\/[^/]+\/[^/]+\/[^/#]+(?:\.git)?(?:#.*)?$/iu.test(base))) return undefined
  const parameters = value.slice(hash + 1).split('&')
  const paths = parameters.filter(part => part.startsWith('path:'))
  const others = parameters.filter(part => !part.startsWith('path:'))
  if (paths.length > 1 || others.length !== 1 || !/^[0-9a-f]{40}$/iu.test(others[0])) return undefined
  const location = base
    .replace(/^(github|gitlab|bitbucket|gist):/iu, (_match, shorthand) => `${gitShorthandHosts[shorthand.toLowerCase()]}/`)
    .replace(/^git\+/iu, '').replace(/^[a-z][a-z0-9+.-]*:\/\//iu, '').replace(/^[^@/]+@/u, '').replace(/^([^/:]+):(?!\d)/u, '$1/')
    .replace(/\/+$/u, '').replace(/\.git$/iu, '').replace(/^[^/]+/u, host => host.toLowerCase())
  const path = (paths[0]?.slice('path:'.length) ?? '').replace(/^\/+|\/+$/gu, '')
  return `${location}#${path}`
}

/** The running DSH version, used to avoid offering a release that requires a newer DSH. */
function currentDshVersion() {
  if (cachedDshVersionRead) return cachedDshVersion
  cachedDshVersionRead = true
  const files = []
  if (process.env.DSH_INSTALL_DIR) files.push(join(process.env.DSH_INSTALL_DIR, 'package.json'))
  if (process.argv[1]) {
    try { files.push(join(dirname(realpathSync(process.argv[1])), '..', 'package.json')) } catch { /* Embedded hosts may not expose a DSH package path. */ }
  }
  for (const file of files) {
    try {
      const manifest = JSON.parse(readFileSync(file, 'utf8'))
      if (manifest?.name === '@deepseek-ai/dsh' && typeof manifest.version === 'string') {
        cachedDshVersion = manifest.version
        return cachedDshVersion
      }
    } catch { /* Try the next anchor. */ }
  }
  return undefined
}

function compatibleWithDsh(requirement, runtimeVersion) {
  if (runtimeVersion === undefined || typeof requirement !== 'string' || requirement.trim() === '') return true
  if (parseVersion(requirement) !== undefined) return compareVersions(requirement, runtimeVersion) === 0
  if (semverModule === undefined) {
    try {
      const anchor = process.env.DSH_INSTALL_DIR ? join(process.env.DSH_INSTALL_DIR, 'package.json') : process.argv[1]
      semverModule = anchor ? createRequire(anchor)('semver') : null
    } catch { semverModule = null }
  }
  if (semverModule === null) return true
  try { return semverModule.satisfies(runtimeVersion, requirement, { includePrerelease: true }) } catch { return true }
}

/** The newest eligible stable (or, without stable entries, prerelease) Git version newer than installed. */
export function selectUpdateTarget(manifest, installed, options = {}) {
  const empty = { latest: null, blocked: null }
  if (parseVersion(installed) === undefined || typeof manifest !== 'object' || manifest === null) return empty
  const plugin = Array.isArray(manifest.plugins)
    ? manifest.plugins.find(candidate => candidate?.name === updatePackageName)
    : undefined
  if (plugin === undefined || !Array.isArray(plugin.versions)) return empty
  const candidates = plugin.versions.flatMap(entry => {
    const parsed = parseVersion(entry?.version)
    const spec = updateSpec(entry?.source)
    if (parsed === undefined || spec === undefined) return []
    return [{
      version: entry.version,
      prerelease: parsed.prerelease.length > 0,
      spec,
      origin: gitOrigin(spec),
      engines: entry.engines,
    }]
  })
  const stable = candidates.filter(candidate => !candidate.prerelease)
  const pool = stable.length > 0 ? stable : candidates
  pool.sort((left, right) => compareVersions(right.version, left.version))
  const newer = pool.filter(candidate => compareVersions(candidate.version, installed) > 0)
  if (newer.length === 0) return empty
  const installedOrigin = gitOrigin(options.source)
  let eligible = newer
  if (installedOrigin !== undefined) {
    const sameOrigin = newer.filter(candidate => candidate.origin === installedOrigin)
    if (sameOrigin.length === 0) {
      return { latest: null, blocked: { reason: 'origin', version: newer[0].version } }
    }
    eligible = sameOrigin
  }
  const compatible = eligible.filter(candidate => compatibleWithDsh(candidate.engines?.dsh, options.runtimeVersion))
  if (compatible.length === 0) {
    const requirement = eligible[0].engines?.dsh
    return {
      latest: null,
      blocked: {
        reason: 'incompatible',
        version: eligible[0].version,
        requirement: typeof requirement === 'string' ? requirement : '',
        runtimeVersion: options.runtimeVersion,
      },
    }
  }
  return { latest: { version: compatible[0].version, spec: compatible[0].spec }, blocked: null }
}

// The SDK marks its own foreground requests in a module-local WeakSet. A
// profile installation can resolve the same SDK version from a different
// path. Consult the running DSH installation's marker in that case.
function hostRequestCheck() {
  if (!process.argv[1]) return isAgentLoopRequest
  try {
    const entry = realpathSync(process.argv[1])
    const manifest = JSON.parse(readFileSync(join(dirname(entry), '..', 'package.json'), 'utf8'))
    if (manifest.name === '@deepseek-ai/dsh' && ['0.2.2-rc.5', '0.3.0-rc.2'].includes(manifest.version)) {
      const loop = createRequire(entry).resolve('@deepseek-ai/dsh-agent-loop')
      const host = createRequire(loop)('@deepseek-ai/dsh-llm').isAgentLoopRequest
      if (typeof host === 'function') return host
    }
  } catch { /* Embedded SDK hosts can supply the peer dependency directly. */ }
  return isAgentLoopRequest
}
const isForegroundRequest = hostRequestCheck()

/** Plugin configuration. The master switch, triggers and memory writes are editable while the plugin stays mounted. */
export const Config = z.object({
  enabled: z.boolean().default(true).volatile(),
  snapshotReview: z.boolean().default(false),
  continuousReview: z.boolean().default(false),
  relayReviewSession: z.boolean().default(false),
  stageReadyAtIdle: z.boolean().default(false),
  candidateReview: z.boolean().default(false),
  unifiedReview: z.boolean().default(false),
  directOffload: z.boolean().default(false),
  readOnlyBash: z.boolean().default(false),
  provider: z.string().default('deepseek-official'),
  model: z.string().default('deepseek-flash'),
  maxTokens: z.natural().min(1),
  stateDirectory: z.string(),
  memoryDirectory: z.string(),
  auditFile: z.string(),
  foregroundBudgetFile: z.string(),
  taskOriginFile: z.string(),
  reviewWorkspace: z.string(),
  writeLongTermMemory: z.boolean().default(true).volatile(),
  exposureThreshold: z.number().min(0.001).max(1000).default(defaultExposureThreshold).volatile(),
  capacityTriggerPercent: z.natural().min(1).max(99).default(defaultCapacityTriggerPercent).volatile(),
})

/** Read a value whether the loader exposes it as a plain field or a volatile reference. */
function configValue(value) {
  return value !== null && typeof value === 'object' && typeof value.get === 'function' ? value.get() : value
}

/** Resolve the accumulated-exposure trigger, tolerating a missing or malformed volatile value. */
export function readExposureThreshold(config = {}) {
  const value = configValue(config.exposureThreshold)
  return Number.isFinite(value) && value > 0 ? value : defaultExposureThreshold
}

/** Resolve the first capacity watermark, tolerating a missing or malformed volatile value. */
export function readCapacityTriggerPercent(config = {}) {
  const value = configValue(config.capacityTriggerPercent)
  return Number.isInteger(value) && value >= 1 && value <= 99 ? value : defaultCapacityTriggerPercent
}

/** Resolve the long-term memory directory inside the session workspace. */
export function resolveMemoryDirectory(workspace, configured) {
  if (configured === undefined || configured === null || configured === '') return join(workspace, '.context-curator')
  return isAbsolute(configured) ? configured : join(workspace, configured)
}

export const name = 'context-curator'
export const inject = ['agents', 'compaction', 'fs', 'llm', 'tokenMeter', 'tools', 'workingDirectory',
  'sessionLogDeepSeek', 'deepseekLlmApiExtensions']
const continuousSessionPrefix = 'context-curator-continuous-'

const jobSessions = new Map()
const diagnosticSamples = new Map()
const diagnosticActivities = []
const diagnosticUsage = new Map()
const activityLimit = 500
const sampleLimit = 320
const recordSample = (sessionId, sample) => {
  const samples = diagnosticSamples.get(sessionId) ?? []
  const previous = samples.at(-1)
  const entry = { ...sample, time_ms: Date.now() }
  samples.push(entry)
  if (samples.length > sampleLimit) samples.splice(0, samples.length - sampleLimit)
  diagnosticSamples.set(sessionId, samples)
  if (previous === undefined || previous.tokens !== entry.tokens) {
    diagnosticActivities.push({ event: 'measurement', session: sessionId, ...entry })
    if (diagnosticActivities.length > activityLimit) diagnosticActivities.splice(0, diagnosticActivities.length - activityLimit)
  }
}
export function apply(ctx, config = {}) {
  const isEnabled = () => configValue(config.enabled) !== false
  const snapshotMode = config.snapshotReview === true
  const memoryEnabled = () => configValue(config.writeLongTermMemory) !== false
  const continuous = !snapshotMode && config.continuousReview === true
  const route = {
    provider: config.provider ?? 'deepseek-official', model: config.model ?? 'deepseek-flash', reasoningEffort: 'max',
    ...(config.maxTokens === undefined ? {} : { maxTokens: config.maxTokens }),
  }
  const directory = config.stateDirectory ?? join(process.env.DSH_HOME ?? join(homedir(), '.dsh'), 'context-curator')
  const states = new Map()
  const reviews = new Map()
  const origins = new WeakMap()
  const lifetime = new AbortController()
  const recordUsage = (sessionId, usage) => {
    const previous = diagnosticUsage.get(sessionId) ?? {
      inputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0, outputTokens: 0, reasoningTokens: 0, totalTokens: 0,
    }
    diagnosticUsage.set(sessionId, {
      inputTokens: previous.inputTokens + (Number(usage.inputTokens) || 0),
      cacheReadTokens: previous.cacheReadTokens + (Number(usage.cacheReadTokens) || 0),
      cacheWriteTokens: previous.cacheWriteTokens + (Number(usage.cacheWriteTokens) || 0),
      outputTokens: previous.outputTokens + (Number(usage.outputTokens) || 0),
      reasoningTokens: previous.reasoningTokens + (Number(usage.reasoningTokens) || 0),
      totalTokens: previous.totalTokens + (Number(usage.totalTokens) || 0),
    })
  }
  const audit = (event, fields = {}) => {
    const session = fields.session ?? (fields.job === undefined ? undefined : jobSessions.get(fields.job))
    const entry = { event, time_ms: Date.now(), ...(session === undefined ? {} : { session }), ...fields }
    diagnosticActivities.push(entry)
    if (diagnosticActivities.length > activityLimit) diagnosticActivities.splice(0, diagnosticActivities.length - activityLimit)
    if (config.auditFile) writeFileSync(config.auditFile, `${JSON.stringify(entry)}\n`, { flag: 'a', mode: 0o600 })
  }
  const budget = config.foregroundBudgetFile && mountForegroundBudget(ctx, config.foregroundBudgetFile, audit)

  registerHistory(ctx, (agent, args) => {
    if (!agent) return
    if (reviews.has(agent.id)) return reviews.get(agent.id)
    const state = states.get(agent.id)
    return historyContext(agent.session, state?.goal, state?.index ?? emptyIndex(), args)
  })
  // Keep the policy routes, activity and history mounted while the master switch
  // is off so the policy panel can turn background work back on. Each entry point
  // checks the live switch before starting reviews, applying offloads or staging
  // idle work.
  const sampleCaptureAttempts = new Map()
  const captureCurrentSample = async sessionId => {
    if ((diagnosticSamples.get(sessionId)?.length ?? 0) > 0) return
    const previousAttempt = sampleCaptureAttempts.get(sessionId) ?? 0
    if (Date.now() - previousAttempt < 5000) return
    sampleCaptureAttempts.set(sessionId, Date.now())
    const session = ctx.agents.get(sessionId)?.session ?? ctx.get('sessions')?.get(sessionId)
    if (!session) return
    try {
      const measurement = await measure(ctx, { agent: { session }, step: undefined, goal: undefined }, lifetime.signal)
      if (measurement === undefined) return
      recordSample(sessionId, {
        step: null,
        tokens: measurement.tokens,
        window: measurement.window,
        occupancy: measurement.tokens / measurement.window,
        native_threshold: measurement.nativeThreshold,
      })
    } catch (_error) {
      // A missing or closing session simply has no fresh measurement to show.
    }
  }
  ctx.inject(['webServer'], scope => {
    let updateManifest
    let updateManifestAt = 0
    const readUpdateManifest = async () => {
      if (updateManifest === undefined || Date.now() - updateManifestAt > updateIndexCacheMs) {
        const response = await fetch(updateIndexUrl, {
          signal: AbortSignal.timeout(updateIndexTimeoutMs),
          headers: { accept: 'application/json' },
        })
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        updateManifest = await response.json()
        updateManifestAt = Date.now()
      }
      return updateManifest
    }
    scope.effect(() => scope.webServer.register({
      kind: 'exact',
      path: '/api/context-curator/status',
      handler: async (req, res) => {
        const connection = ctx.get('connection')
        const rejection = connection?.requestRejection?.(req)
        if (rejection !== undefined) {
          res.statusCode = rejection
          res.end()
          return
        }
        if (req.method !== 'GET') {
          res.statusCode = 405
          res.setHeader('allow', 'GET')
          res.end()
          return
        }
        const url = new URL(String(req.url), 'http://localhost')
        const sessionId = url.searchParams.get('sessionId') ?? ''
        if (sessionId !== '') await captureCurrentSample(sessionId)
        const samples = sessionId === '' ? [] : (diagnosticSamples.get(sessionId) ?? [])
        const activities = sessionId === ''
          ? diagnosticActivities.slice(-120)
          : diagnosticActivities.filter(item => item.session === sessionId).slice(-120)
        const usage = sessionId === '' ? undefined : diagnosticUsage.get(sessionId)
        const estimatedCostNano = usage === undefined
          ? 0
          : usage.inputTokens * 2000 + usage.cacheWriteTokens * 2000
            + usage.cacheReadTokens * 40 + usage.outputTokens * 8000
        res.statusCode = 200
        res.setHeader('content-type', 'application/json; charset=utf-8')
        res.setHeader('cache-control', 'no-store')
        res.end(JSON.stringify({
          now: Date.now(),
          session_id: sessionId,
          policy: {
            enabled: isEnabled(),
            write_long_term_memory: memoryEnabled(),
            exposure_threshold: readExposureThreshold(config),
            capacity_trigger_percent: readCapacityTriggerPercent(config),
          },
          samples,
          activities,
          usage: usage ?? null,
          estimated_cost_cny: estimatedCostNano / 1_000_000_000,
        }))
      },
    }), 'context-curator: status route')
    scope.effect(() => scope.webServer.register({
      kind: 'exact',
      path: '/api/context-curator/update',
      handler: async (req, res) => {
        const connection = ctx.get('connection')
        const rejection = connection?.requestRejection?.(req)
        if (rejection !== undefined) {
          res.statusCode = rejection
          res.end()
          return
        }
        if (req.method !== 'GET') {
          res.statusCode = 405
          res.setHeader('allow', 'GET')
          res.end()
          return
        }
        const url = new URL(String(req.url), 'http://localhost')
        const installed = url.searchParams.get('installed') ?? ''
        const source = url.searchParams.get('source') ?? undefined
        res.setHeader('content-type', 'application/json; charset=utf-8')
        res.setHeader('cache-control', 'no-store')
        if (installed === '') {
          res.statusCode = 400
          res.end(JSON.stringify({ error: 'installed is required' }))
          return
        }
        try {
          const manifest = await readUpdateManifest()
          const target = selectUpdateTarget(manifest, installed, { source, runtimeVersion: currentDshVersion() })
          res.statusCode = 200
          res.end(JSON.stringify({ installed, ...target }))
        } catch (error) {
          res.statusCode = 502
          res.end(JSON.stringify({ error: error instanceof Error ? error.message : String(error) }))
        }
      },
    }), 'context-curator: update route')
  })
  const isReview = sessionId => sessionId?.startsWith('context-curator-snapshot-')
    || (continuous && sessionId?.startsWith(continuousSessionPrefix))
  ctx.sessionLogDeepSeek.registerExclusion(({ sessionId }) => isReview(sessionId))
  if (config.relayReviewSession === true) {
    ctx.deepseekLlmApiExtensions.register('dsh_context_curator_review_session', {
      prepare: ({ sessionId }) => isReview(sessionId) ? { value: sessionId } : undefined,
    })
  }
  mkdirSync(directory, { recursive: true, mode: 0o700 })
  ctx.on('dispose', () => lifetime.abort(new Error('The DSH host is closing')))
  ctx.on('loader/volatile-update', () => {
    const exposureThreshold = readExposureThreshold(config)
    const capacityTriggerPercent = readCapacityTriggerPercent(config)
    for (const state of states.values()) state.schedule.setPolicy(exposureThreshold, capacityTriggerPercent)
    audit('policy_updated', {
      enabled: isEnabled(), write_long_term_memory: memoryEnabled(),
      exposure_threshold: exposureThreshold, capacity_trigger_percent: capacityTriggerPercent,
    })
  })

  if (config.stageReadyAtIdle) {
    ctx.on('agent/created', async ({ agent, source, signal }) => {
      if (!isEnabled()) return
      if (source === 'resume' && !reviews.has(agent.id)) {
        const resumeSignal = signal ?? lifetime.signal
        const workspace = await ctx.workingDirectory.ensure(agent, resumeSignal)
        await stageIdle(stateFor(agent, workspace), resumeSignal)
      }
    })
    ctx.on('agent/status', ({ agent, status }) => {
      if (!isEnabled()) return
      const state = states.get(agent.id)
      if (status === 'idle' && state?.agent === agent) void stageIdle(state)
    })
  }

  ctx.on('agent/pre-step', async ({ agent, messages, turn, signal }, next) => {
    if (!isEnabled()) return next()
    if (reviews.has(agent.id)) return next()
    const workspace = await ctx.workingDirectory.ensure(agent, signal)
    if (!isEnabled()) return next()
    const state = stateFor(agent, workspace)
    const latest = messages.filter(message => message.source.kind === 'user').at(-1)
    state.goal = latest?.id ?? state.goal
    state.turn = turn
    state.cwd = reviewDirectory(config.taskOriginFile, workspace)
    if (state.recovery && !state.active) resumeReview(state)
    let before = await measure(ctx, state, signal)
    if (!isEnabled()) return next()
    if (before?.pressureEnabled && before.tokens >= before.nativeThreshold) {
      const pressure = state.schedule.eligible(before, true)
      if (pressure.reasons.includes('native_pressure')) {
        if (!state.active && !state.ready) startReview(state, before, pressure, { pendingMessages: messages })
        if (state.active) {
          const started = performance.now()
          const job = state.active
          budget?.pause(agent)
          audit('pressure_wait_start', { session: agent.id, job: job.data.id, cwd: state.cwd })
          try { await waitForJob(job.done, signal) } finally {
            audit('pressure_wait_end', { session: agent.id, job: job.data.id, elapsed_ms: performance.now() - started })
            budget?.resume(agent)
          }
        }
        if (!isEnabled()) return next()
        state.schedule.settlePressure(before.boundary)
        before = await applyAndMeasure(state, before, signal, undefined, messages)
        audit('pressure_remeasured', { session: agent.id, tokens: before?.tokens, threshold: before?.nativeThreshold })
        persist(state)
      }
    } else {
      before = await applyAndMeasure(state, before, signal, undefined, messages)
    }
    state.beforeNative = before
    return next()
  }, { prepend: true })

  ctx.on('session/event', (session, event) => {
    const state = states.get(session.id)
    if (state?.agent.session !== session) return
    if (event.type === 'step/start') state.step = event.seq
    if (event.type === 'user/message' && event.data.source.kind === 'user') state.goal = event.data.id
    if (event.type === 'user/message' && event.data.source.kind === 'compact-checkpoint') {
      state.nativeReduction = state.beforeNative
    }
  })

  ctx.on('llm/stream', async function* (request, next) {
    if (!isEnabled()) {
      for await (const chunk of next()) yield chunk
      return
    }
    const state = states.get(request.sessionId)
    const observation = state && isForegroundRequest(request) ? await measure(ctx, state, request.signal) : undefined
    let observed = false
    for await (const chunk of next()) {
      if (!isEnabled()) {
        yield chunk
        continue
      }
      if (!observed && observation) {
        observed = true
        if (state.nativeReduction) {
          state.schedule.rearmAfterReduction(state.nativeReduction, observation)
          state.nativeReduction = undefined
        }
        let adopted
        const prepared = state.prepared
        if (prepared) {
          const requestIds = new Set(request.messages.map(message => message.id))
          const applied = prepared.replacements
            ? prepared.replacements.every(seq => state.agent.session.surface.nodes.includes(seq))
              && prepared.removedIds.every(id => !requestIds.has(id))
            : prepared.cues.every(id => requestIds.has(id))
          if (applied) {
            if (prepared.before) state.schedule.rearmAfterReduction(prepared.before, observation)
            audit('adopted', { job: prepared.job, session: state.agent.id, cwd: state.cwd, tokens: observation.tokens, window: observation.window,
              offloaded_spans: (prepared.replacements ?? prepared.cues).length, offloaded_messages: prepared.messages,
              estimated_net_input_tokens: prepared.estimatedNetInputTokens })
            adopted = prepared
          }
          state.prepared = undefined
        }
        const recheck = adopted && recheckQueuedExposure(state, adopted, observation)
        state.schedule.observe(observation)
        let trigger = state.schedule.eligible(observation, true)
        let history
        if (trigger.occupancy * 100 < trigger.capacityTriggerPercent && trigger.reasons.includes('interaction_exposure')) {
          history = snapshotMode || !memoryEnabled() ? hasSteps(state.agent.session, state.goal) : reviewableHistory(state.agent.session, state.goal)
          if (!history) trigger = state.schedule.eligible(observation, false)
        }
        if (recheck) {
          audit('queued_exposure_rechecked', { job: adopted.job, ...recheck, exposure: trigger.exposure,
            threshold: trigger.exposureThreshold, reasons: trigger.reasons })
        }
        if (observation.tokens < observation.nativeThreshold && trigger.reasons.length > 0) {
          if (state.active || state.ready) {
            const previous = state.pending
            const compatible = pendingContinues(state, previous)
            const reasons = [...new Set([...(compatible ? previous.reasons : []), ...trigger.reasons])]
            const exposure = (compatible ? previous.exposure : undefined)
              ?? (trigger.reasons.includes('interaction_exposure') ? {
                job: state.active?.data.id ?? state.ready.job, exposure: trigger.exposure, interactions: trigger.interactions,
              } : undefined)
            const queued = { goal: state.goal, cwd: state.cwd, enteredAt: compatible ? previous.enteredAt : Date.now(),
              reasons, boundary: observation.boundary }
            state.pending = {
              ...queued, exposure,
            }
            audit('queued', { session: state.agent.id, ...queued })
          } else {
            startReview(state, observation, trigger, { groupedSnapshot: history })
          }
        } else if (!state.active && !state.ready) {
          state.pending = undefined
        }
        persist(state)
      }
      yield chunk
    }
  })

  function stateFor(agent, workspace = ctx.workingDirectory.get(agent.session)) {
    const existing = states.get(agent.id)
    if (existing?.agent.session === agent.session) return existing
    const path = join(directory, `${digest(String(agent.id))}.json`)
    const { store, saved } = openState(path, snapshotMode, {
      indexDirectory: resolveMemoryDirectory(workspace, config.memoryDirectory),
    })
    if (saved && (snapshotMode ? saved.snapshotVersion !== 1 : saved.snapshotVersion !== undefined)) {
      throw new Error('Review mode mismatch: use a separate foreground session')
    }
    const state = {
      agent, store, schedule: new ReviewSchedule(saved?.schedule, readExposureThreshold(config), readCapacityTriggerPercent(config)),
      index: saved?.index ?? emptyIndex(),
      goal: saved?.goal, ready: saved?.ready, recovery: saved?.recovery, prepared: saved?.prepared, pending: saved?.pending,
      reviewSession: saved?.reviewSession, reviewedThrough: saved?.reviewedThrough,
    }
    states.set(agent.id, state)
    return state
  }

  function persist(state) {
    state.store.save({
      ...(snapshotMode && { snapshotVersion: 1, reviewedThrough: state.reviewedThrough }),
      schedule: state.schedule.snapshot(), index: state.index, goal: state.goal,
      ready: state.ready, recovery: state.recovery, prepared: state.prepared, pending: state.pending,
      reviewSession: state.reviewSession,
    })
  }

  function recheckQueuedExposure(state, prepared, observation) {
    // Do not rewrite the integral of the already observed requests.
    if (snapshotMode || !memoryEnabled()) return
    const pending = state.pending
    const queued = pending?.exposure
    if (queued?.job !== prepared.job || !pendingContinues(state, pending)
      || !(prepared.estimatedNetInputTokens > 0) || prepared.before?.window !== observation.window) return
    const occupancy = observation.tokens / observation.window
    const revised = state.schedule.recheckQueuedExposure(queued, occupancy)
    pending.exposure = undefined
    return { enteredAt: pending.enteredAt, occupancy, queued_exposure: queued.exposure,
      queued_interactions: queued.interactions, revised_queued_exposure: revised }
  }

  function startReview(state, measurement, trigger, { pendingMessages = [], groupedSnapshot } = {}) {
    if (!isEnabled()) return
    // An independent snapshot never inherits indexing instructions from a continuous reviewer.
    const writeLongTermMemory = memoryEnabled()
    if (snapshotMode || !writeLongTermMemory) {
      const job = {
        writeLongTermMemory,
        id: randomUUID(), cwd: state.cwd, goal: state.goal, window: measurement.window,
        trigger: triggerPacket(measurement, trigger),
        ...snapshotData(state.agent.session, state.goal, pendingMessages),
      }
      return admitJob(state, job, trigger)
    }
    const groupInteractions = config.candidateReview === true
    const snapshot = (groupInteractions ? groupedSnapshot : undefined)
      ?? captureContext(state.agent.session, state.goal, groupInteractions)
    for (const message of pendingMessages) {
      if (message.source.kind !== 'user') continue
      const ref = `dialogue:pending:${message.id}`
      snapshot.dialogue.push({ ref, speaker: 'user', content: message.content })
      snapshot.records.set(ref, { role: 'user', content: message.content })
      snapshot.evidence.set(ref, [])
    }
    const job = {
      id: randomUUID(), cwd: state.cwd, goal: state.goal, window: measurement.window,
      trigger: triggerPacket(measurement, trigger), dialogue: snapshot.dialogue,
      evidence: [...snapshot.evidence], records: [...snapshot.records], view: [...snapshot.view], groupInteractions,
    }
    if (continuous) job.goalRef = snapshot.dialogue.findLast(entry => entry.speaker === 'user')?.ref
    origins.set(job, { session: state.agent.session, through: state.agent.session.seq })
    admitJob(state, job, trigger)
  }

  function admitJob(state, job, trigger) {
    jobSessions.set(job.id, state.agent.id)
    state.schedule.admit(trigger)
    const pendingSince = state.pending?.enteredAt
    state.pending = undefined
    state.recovery = job
    persist(state)
    audit('admitted', { session: state.agent.id, job: job.id, cwd: job.cwd, trigger: job.trigger, pendingSince })
    resumeReview(state)
  }

  function resumeReview(state) {
    if (!isEnabled()) return
    const job = state.recovery
    jobSessions.set(job.id, state.agent.id)
    const active = { data: job }
    state.active = active
    active.done = (job.snapshotVersion === 1 ? runSnapshot(state, job) : runReview(state, job)).catch(error => {
      if (lifetime.signal.aborted) return
      audit('terminal_failure', { job: job.id, name: error.name, message: error.message })
      state.recovery = undefined
      persist(state)
    }).finally(() => { state.active = undefined; jobSessions.delete(job.id) })
  }

  async function runSnapshot(state, job) {
    if (job.repairStage) throw new Error('Interrupted snapshot correction: keep the current view')
    const session = state.agent.session
    const { records, packet, view, job: expanded } = snapshotInput(job, session, state.index)
    const id = 'context-curator-snapshot-' + randomUUID()
    const writeLongTermMemory = job.writeLongTermMemory !== false
    const protocol = snapshotProtocol(packet, writeLongTermMemory)
    reviews.set(id, { records, view, session, through: job.through, lazyHistory: true, index: state.index, protocol })
    audit('stage_start', { job: job.id, stage: 'review', review_session: id, cwd: job.cwd, snapshot_version: 1 })
    try {
      const result = await runStage(ctx, {
        id, route, cwd: job.cwd, workspace: config.reviewWorkspace, stage: 'review',
        packet, window: job.window, signal: lifetime.signal, protocol, writeLongTermMemory,
        snapshotRules: snapshotInstructions(writeLongTermMemory),
        validate: (value, reject) => validateSnapshot(value, expanded, state.index, view, reject),
        onRepair() { job.repairStage = 'review'; persist(state) },
        audit: (event, data) => audit(event, { job: job.id, ...data }),
        onUsage: usage => recordUsage(state.agent.id, usage),
      })
      lifetime.signal.throwIfAborted()
      if (writeLongTermMemory) state.index = result.index
      state.ready = { job: job.id, units: result.selected, goal: job.goal, direct: true, writeLongTermMemory }
      state.recovery = undefined
      state.reviewedThrough = job.through
      persist(state)
      audit('stage_validated', { job: job.id, stage: 'review' })
      if (writeLongTermMemory) audit('index_committed', { job: job.id, through: job.through, experiences: Object.keys(state.index.experiences).length })
      for (const detail of result.retained) audit('offload_candidate_retained', { job: job.id, ...detail })
      audit('review_completed', { job: job.id, targets: result.selected.map(unit => unit.ref),
        decisions: result.selected.map(({ ref, decision }) => ({ ref, ...decision })), subgoal: result.subgoal })
    } finally { reviews.delete(id) }
    if (config.stageReadyAtIdle) await stageIdle(state)
  }

  async function runReview(state, job) {
    if (job.repairStage) throw new Error(`Context Curator output correction was interrupted at stage ${job.repairStage}`)
    const evidence = new Map(job.evidence)
    const records = new Map(job.records)
    const view = new Map(job.view)
    const dialogueRefs = job.groupInteractions
      ? new Map(job.dialogue.flatMap(({ ref }) => (evidence.get(ref) ?? []).map(source => [source, ref])))
      : undefined
    const offloadView = dialogueRefs
      ? new Map([...view].filter(([, unit]) => unit.sources.some(source => dialogueRefs.has(source))))
      : view
    const unified = continuous && config.unifiedReview === true && job.groupInteractions
    const direct = unified && config.directOffload === true
    const stage = async (name, packet, validate) => {
      const id = (continuous && state.reviewSession)
        || `${continuous ? continuousSessionPrefix : `context-curator-${name}-`}${randomUUID()}`
      reviews.set(id, { records, view, index: state.index, ...origins.get(job) })
      audit('stage_start', { job: job.id, stage: name, review_session: id, cwd: job.cwd,
        ...(continuous && { continuous: true }) })
      try {
        const result = await runStage(ctx, {
          id, cwd: job.cwd, workspace: config.reviewWorkspace, route, stage: name, packet, window: job.window,
          validate, signal: lifetime.signal, readOnlyBash: config.readOnlyBash, groupInteractions: job.groupInteractions,
          continuous, resume: continuous && Boolean(state.reviewSession),
          onSessionReady(afterSeq) {
            if (!state.reviewSession) {
              state.reviewSession = id
              persist(state)
            }
            audit('stage_session_opened', { job: job.id, stage: name, review_session: id, after_seq: afterSeq })
          },
          onRepair() {
            job.repairStage = name
            persist(state)
          },
          audit: (event, values) => audit(event, { job: job.id, ...values }),
          onUsage: usage => recordUsage(state.agent.id, usage),
        })
        audit('stage_validated', { job: job.id, stage: name })
        return result
      } finally { reviews.delete(id) }
    }
    if (!job.analysis) {
      const input = analysisInput(job.dialogue, evidence, state.index, continuous ? job.goalRef : undefined)
      if (dialogueRefs) input.index_candidates = indexingCandidates(offloadView, dialogueRefs, state.index)
      if (unified) {
        input.working_view = [...offloadView.values()].map(unit => ({
          ref: unit.ref, protected: unit.protected,
          dialogue_refs: unit.sources.map(source => dialogueRefs.get(source)).filter(Boolean),
          indexed: unit.sources.every(source => state.index.associations[source]?.length),
          experience_refs: indexedExperiences(unit.sources, state.index),
        }))
      }
      const result = await stage(unified ? 'review' : 'analysis', {
        guards: { review_trigger: job.trigger }, ...input,
      }, (value, reject) => {
        if (unified && !validatePlanShape(value.offload, reject, 'offload')) return null
        const analysis = validateAnalysis(unified ? value.analysis : value, evidence, state.index, job.id, job.groupInteractions,
          unified ? (reason, path) => reject(reason, path === '$' ? 'analysis' : `analysis.${path}`) : reject)
        return analysis && (unified ? { ...analysis, offload: value.offload } : analysis)
      })
      state.index = result.index
      job.analysis = result.result
      if (unified) job.offload = result.offload
      delete job.repairStage
      persist(state)
      audit('index_committed', { job: job.id, experiences: Object.keys(state.index.experiences).length,
        ...(input.index_candidates && { candidate_units: input.index_candidates.total,
          shown_candidate_units: input.index_candidates.units.length,
          association_updates: job.analysis.index_updates.associations.filter(row => row.experience_refs.length).length }) })
    }
    const protectedSources = new Set(job.analysis.current_goal.evidence_refs.flatMap(ref => evidence.get(ref) ?? []))
    const current = direct ? undefined : latestUserMessage(state.agent.session)
    const updates = direct ? undefined : userMessagesSince(state.agent.session, job.goal, current?.id)
    const latestInstructions = updates?.length && updates.every(message =>
      message.content.length && message.content.every(block => block.type === 'text'))
      ? updates.flatMap(message => message.content.map(block => block.text)) : undefined
    const reviewedGoal = !unified && latestInstructions ? current.id : job.goal
    const citedExperiences = new Set()
    for (const instruction of latestInstructions ?? []) {
      for (const ref of instruction.match(/\b(?:(?:view|source|dialogue):\d+|experience:[a-f0-9]{24})\b/g) ?? []) {
        if (ref.startsWith('experience:')) citedExperiences.add(ref)
        for (const source of evidence.get(ref) ?? []) protectedSources.add(source)
      }
    }
    const protectedUnit = unit => unit.protected || unit.sources.some(source => protectedSources.has(source))
      || (citedExperiences.size > 0 && indexedExperiences(unit.sources, state.index).some(ref => citedExperiences.has(ref)))
    const workingView = [...offloadView.values()].map(unit => {
      const experienceRefs = indexedExperiences(unit.sources, state.index)
      return {
        ref: unit.ref, sources: unit.sources, protected: protectedUnit(unit),
        indexed: unit.sources.every(source => state.index.associations[source]?.length),
        ...(experienceRefs.length ? { experience_refs: experienceRefs } : {}),
      }
    })
    const clearGoal = job.analysis.current_goal.status === 'clear'
    const hasEligibleUnits = workingView.some(unit => unit.indexed && !unit.protected)
    const pendingGoal = state.goal === job.goal && job.goalRef === `dialogue:pending:${job.goal}`
    let units = []
    if (!direct && unified && !pendingGoal && !continuingMessages(state.agent.session, job.goal, current?.id)) {
      audit('offload_skipped', { job: job.id, reason: 'instructions_unverified' })
    } else if (job.groupInteractions && (!clearGoal || !hasEligibleUnits)) {
      audit('offload_skipped', { job: job.id, reason: clearGoal ? 'no_eligible_units' : 'uncertain_goal' })
    } else if (direct) {
      const plan = validatePlan(job.offload, offloadView, state.index,
        reason => audit('offload_skipped', { job: job.id, reason }), {
          retain: (ref, reason) => audit('offload_candidate_retained', { job: job.id, ref, reason }),
          protectedUnit,
        })
      units = plan?.units ?? []
    } else {
      const checkPlan = (value, reject) => {
        const candidate = validatePlan(value, offloadView, state.index, reject)
        if (!candidate) return null
        if ((candidate.units.length && !clearGoal)
          || candidate.units.some(protectedUnit)) {
          reject('current_goal_or_evidence_requires_retention')
          return null
        }
        return candidate
      }
      const plan = unified
        ? checkPlan(job.offload, reason => audit('offload_skipped', { job: job.id, reason }))
        : await stage('offload', {
          analysis: continuous ? { current_goal: job.analysis.current_goal } : job.analysis,
          working_view: workingView,
          ...(latestInstructions && { instructions_since_analysis: latestInstructions }),
        }, checkPlan)
      units = plan?.units ?? []
    }
    state.ready = { job: job.id, goal: reviewedGoal, units, ...(direct && { direct: true }) }
    state.recovery = undefined
    persist(state)
    audit('review_completed', { job: job.id, targets: units.map(unit => unit.ref),
      ...(!unified && latestInstructions && { updated_instructions: updates.length }) })
    if (config.stageReadyAtIdle) await stageIdle(state)
  }

  async function stageIdle(state, resumeSignal) {
    if (!isEnabled() || !state.ready || state.idleStaging || state.agent.status !== 'idle' || lifetime.signal.aborted) return
    state.idleStaging = true
    try {
      const stage = async signal => {
        signal.throwIfAborted()
        if (!isEnabled()) return
        const current = latestUserMessage(state.agent.session)
        if (!current) return
        state.goal = current.id
        const before = await measure(ctx, state, signal)
        if (!signal.aborted) await applyAndMeasure(state, before, signal, 'idle')
      }
      // The SDK already holds its maintenance phase while it publishes a restored agent.
      if (resumeSignal) await stage(resumeSignal)
      else await state.agent.runMaintenance(stage)
    } catch (error) {
      if (!lifetime.signal.aborted) ctx.logger.warn(`Context Curator idle offload could not be prepared: ${error.message}`)
    } finally {
      state.idleStaging = false
    }
  }

  async function applyAndMeasure(state, before, signal, boundary, messages) {
    // There is no await between the fresh pre-step measurement and this call on
    // the ordinary path. Pressure waits may span a completed review or a new turn.
    if (!state.ready && before && !boundary && before.tokens < before.nativeThreshold
        && before.revision === state.agent.session.seq) return before
    const prepared = applyReady(state, before, boundary, messages)
    const after = await measure(ctx, state, signal)
    if (prepared && before && after && before.window === after.window
        && before.reserved === after.reserved && before.nativeThreshold === after.nativeThreshold) {
      prepared.estimatedNetInputTokens = before.tokens - after.tokens
      if (boundary === 'idle') persist(state)
    }
    return after
  }

  function applyReady(state, before, boundary, incoming) {
    if (!isEnabled()) return
    const ready = state.ready
    if (!ready) return
    state.ready = undefined
    const snapshotEdit = snapshotMode || ready.writeLongTermMemory === false
    const session = state.agent.session
    const replacements = []
    const removedIds = []
    const messages = new Set()
    const updates = ready.direct ? [] : continuingMessages(session, ready.goal, state.goal, incoming)
    const retained = { instructions_unverified: 0, source_unavailable: 0 }
    if (updates) {
      for (const unit of ready.units) {
        const spans = unit.spans ?? [unit.seqs]
        if (!(snapshotEdit ? matchesSnapshot(session, unit) : spans.every(seqs => stillVisible(session, seqs)))
          || !unit.sources.every(source => ready.writeLongTermMemory === false
            ? readSource(session, session.seq, source) : indexedExperiences([source], state.index).length)) {
          retained.source_unavailable += 1
          if (snapshotEdit) audit('offload_candidate_retained', { job: ready.job, session: state.agent.id, ref: unit.ref, reason: 'integrity' })
          continue
        }
        for (const seqs of spans) {
          for (const seq of seqs) {
            const message = session.deriveEventMessage(session.eventAt(seq))
            if (message) removedIds.push(message.id)
          }
          // The DeepSeek adapter omits empty user messages. The SDK keeps this node for journal replay.
          const message = createUserMessage({ source: { kind: OFFLOAD_MARKER }, content: [] })
          const replacement = session.append('user/message', message, {
            surfaceOp: { op: 'replace', startSeq: seqs[0], endSeq: seqs.at(-1) }, sourceEventSeqs: seqs,
          })
          replacements.push(replacement.seq)
        }
        for (const seq of unit.seqs) {
          const event = session.eventAt(seq)
          if (event?.type === 'assistant/message' || event?.type === 'user/message') messages.add(seq)
        }
        if (snapshotEdit) audit('offload_applied', { job: ready.job, session: state.agent.id, ref: unit.ref, kind: unit.kind, spans: spans.length })
      }
    } else {
      retained.instructions_unverified = ready.units.length
    }
    const prepared = replacements.length ? { job: ready.job, before, replacements, removedIds, messages: messages.size } : undefined
    if (prepared) state.prepared = prepared
    audit('view_checked', { job: ready.job, session: state.agent.id, requested: ready.units.length, staged: replacements.length, boundary,
      ...(updates?.length && { continued: updates.length }), retained })
    persist(state)
    return prepared
  }
}

const digest = value => createHash('sha256').update(value).digest('hex')

function publishFile(path, text, durable) {
  const temporary = `${path}.${randomUUID()}.tmp`
  try {
    writeFileSync(temporary, text, { flag: 'wx', mode: 0o600, flush: durable })
    renameSync(temporary, path)
  } catch (error) {
    if (error.code !== 'EEXIST') {
      try { unlinkSync(temporary) } catch { /* No file was created or the next save will reclaim it. */ }
    }
    throw error
  }
}

function syncParent(path) {
  if (process.platform === 'win32') return
  const fd = openSync(dirname(path), 'r')
  try { fsyncSync(fd) } finally { closeSync(fd) }
}

export function openState(path, snapshotMode, options = {}) {
  // Preserve the v0.1 checkpoint for rollback. Only committed evidence and
  // scheduling state transfer. Never replay a pending edit in another protocol.
  const store = new CuratorStore(snapshotMode ? path + '.snapshot-v1' : path, options)
  let saved = store.load()
  if (snapshotMode && !saved) {
    const previous = new CuratorStore(path).load()
    if (previous && previous.snapshotVersion === undefined) {
      const { index, schedule, goal } = previous
      saved = { snapshotVersion: 1, index, schedule, goal }
    }
  }
  return { store, saved }
}

// One writer per foreground session. Keep immutable records beside the manifest.
export class CuratorStore {
  #index
  #review
  #obsolete = new Set()

  constructor(path, { indexDirectory = dirname(path) } = {}) {
    this.path = path
    this.indexDirectory = indexDirectory
  }

  #indexPath(hash) {
    return join(this.indexDirectory, `${basename(this.path)}.index-${hash}`)
  }

  #read(kind, hash) {
    if (typeof hash !== 'string' || !/^[a-f0-9]{64}$/.test(hash)) throw new Error('Invalid Curator snapshot digest')
    const file = kind === 'index' ? this.#indexPath(hash) : `${this.path}.${kind}-${hash}`
    let bytes
    let legacy
    try {
      bytes = readFileSync(file)
    } catch (error) {
      if (kind !== 'index' || error.code !== 'ENOENT') throw error
      legacy = `${this.path}.index-${hash}`
      try {
        bytes = readFileSync(legacy)
      } catch (legacyError) {
        if (legacyError.code === 'ENOENT') throw error
        throw legacyError
      }
    }
    if (digest(bytes) !== hash) throw new Error(`Corrupt Curator ${kind} snapshot`)
    if (legacy && this.indexDirectory !== dirname(this.path)) {
      mkdirSync(this.indexDirectory, { recursive: true, mode: 0o700 })
      publishFile(file, bytes, true)
      // Keep the old location as a migration fallback for older releases.
      this.#obsolete.delete(legacy)
    }
    return { file, hash, value: JSON.parse(bytes) }
  }

  load() {
    let saved
    try { saved = JSON.parse(readFileSync(this.path, 'utf8')) } catch (error) {
      if (error.code !== 'ENOENT') throw error
    }
    // Only reclaim our own abandoned artifacts, and only after the next commit.
    const prefix = basename(this.path) + '.'
    for (const directory of new Set([dirname(this.path), this.indexDirectory])) {
      let names
      try {
        names = readdirSync(directory)
      } catch (error) {
        if (error.code === 'ENOENT') continue
        throw error
      }
      for (const name of names) {
        if (name.startsWith(prefix) && /^(?:(?:index|review)-[a-f0-9]{64}(?:\.[a-f0-9-]{36}\.tmp)?|[a-f0-9-]{36}\.tmp)$/.test(name.slice(prefix.length))) {
          this.#obsolete.add(join(directory, name))
        }
      }
    }
    if (saved?.storeVersion === undefined) return saved // Original inline checkpoint.
    const { storeVersion, indexHash, reviewHash, ...state } = saved
    if (storeVersion !== 2 || Boolean(state.recovery) !== (reviewHash !== undefined)) {
      throw new Error('Invalid Curator checkpoint')
    }
    this.#index = this.#read('index', indexHash)
    state.index = this.#index.value
    if (state.recovery) {
      this.#review = this.#read('review', reviewHash)
      Object.assign(state.recovery, this.#review.value)
    }
    return state
  }

  #snapshot(kind, value) {
    const text = JSON.stringify(value)
    const hash = digest(text)
    const file = kind === 'index' ? this.#indexPath(hash) : `${this.path}.${kind}-${hash}`
    if (kind === 'index') mkdirSync(this.indexDirectory, { recursive: true, mode: 0o700 })
    publishFile(file, text, true)
    this.#obsolete.add(file)
    return { file, hash, value }
  }

  save({ index, recovery, ...state }) {
    const nextIndex = this.#index?.value === index ? this.#index : this.#snapshot('index', index)
    let nextReview
    if (recovery) {
      const { dialogue, evidence, records, view, ...progress } = recovery
      state.recovery = progress
      const prior = this.#review?.value
      nextReview = prior && prior.dialogue === dialogue && prior.evidence === evidence
        && prior.records === records && prior.view === view
        ? this.#review : this.#snapshot('review', { dialogue, evidence, records, view })
    }
    const changed = nextIndex !== this.#index || nextReview !== this.#review
    if (changed) {
      syncParent(this.path)
      if (this.indexDirectory !== dirname(this.path)) syncParent(join(this.indexDirectory, basename(this.path)))
    }
    publishFile(this.path, JSON.stringify({
      ...state, storeVersion: 2, indexHash: nextIndex.hash, reviewHash: nextReview?.hash,
    }), changed)
    if (changed || this.#obsolete.size) syncParent(this.path)
    if (this.#index) this.#obsolete.add(this.#index.file)
    if (this.#review) this.#obsolete.add(this.#review.file)
    this.#index = nextIndex
    this.#review = nextReview
    this.#obsolete.delete(nextIndex.file)
    this.#obsolete.delete(nextReview?.file)
    for (const file of this.#obsolete) {
      try { unlinkSync(file) } catch (error) {
        if (error.code !== 'ENOENT') continue
      }
      this.#obsolete.delete(file)
    }
  }
}

function reviewableHistory(session, goal) {
  if (!goal || !session.surface.nodes.some(seq => {
    const event = session.eventAt(seq)
    return event?.type === 'user/message' && event.data.source.kind === 'user' && event.data.id !== goal
  })) return
  const snapshot = captureContext(session, goal, true)
  const dialogueSources = new Set(snapshot.dialogue.flatMap(({ ref }) => snapshot.evidence.get(ref) ?? []))
  if ([...snapshot.view.values()].some(unit => !unit.protected && unit.sources.some(ref => dialogueSources.has(ref)))) {
    return snapshot
  }
}

function pendingContinues(state, pending) {
  return pending && pending.cwd === state.cwd
    && continuingMessages(state.agent.session, pending.goal, state.goal) !== undefined
}

function latestUserMessage(session) {
  return session.snapshotEvents().findLast(event =>
    event.type === 'user/message' && event.data.source.kind === 'user')?.data
}

function userMessagesSince(session, anchor, current, incoming = []) {
  if (!anchor || !current) return
  if (anchor === current) return []
  const messages = new Map()
  for (const event of session.snapshotEvents()) {
    if (event.type === 'user/message' && event.data.source.kind === 'user') messages.set(event.data.id, event.data)
  }
  for (const message of incoming) {
    if (message.source.kind === 'user') messages.set(message.id, message)
  }
  const ids = [...messages.keys()]
  const start = ids.indexOf(anchor)
  const end = ids.indexOf(current)
  if (start >= 0 && end > start) return ids.slice(start + 1, end + 1).map(id => messages.get(id))
}

function continuingMessages(session, anchor, current, incoming) {
  const updates = userMessagesSince(session, anchor, current, incoming)
  if (updates?.every(isPlainContinuation)) return updates
}

function isPlainContinuation(message) {
  // An exact continuation adds no constraint or reference that the previous review could have missed.
  return message.content.length === 1 && message.content[0].type === 'text'
    && /^(?:(?:please\s+)?continue|go on|请?继续)[.!。！]?$/iu.test(message.content[0].text.trim())
}

async function measure(ctx, state, signal) {
  const session = state.agent.session
  const header = session.requestHeader()
  if (!header) return
  try {
    const { provider, model, maxTokens } = header.config
    const info = await ctx.llm.resolveModelInfo(provider, model, signal)
    const window = info.context?.contextWindow
    if (!Number.isSafeInteger(window) || window <= 0) return
    const config = ctx.compaction.config
    const specific = config.modelPolicies.find(policy => policy.provider === provider && policy.model === model)
    const reserved = maxTokens ?? info.defaultMaxTokens ?? 0
    const nativeThreshold = Math.floor(Math.min(window * (specific?.thresholdRatio ?? config.thresholdRatio),
      window - reserved - (specific?.headroomTokens ?? config.headroomTokens)))
    const { totalTokens: tokens } = ctx.tokenMeter.measure(session, header)
    if (nativeThreshold <= 0 || !Number.isSafeInteger(tokens) || tokens < 0) return
    const boundary = digest(JSON.stringify([state.goal, session.surface.nodes, header.config]))
    recordSample(state.agent.id, {
      step: state.step ?? null, tokens, window, occupancy: tokens / window, native_threshold: nativeThreshold,
    })
    return { step: state.step, window, tokens, nativeThreshold, reserved, boundary, pressureEnabled: config.auto,
      revision: session.seq }
  } catch (error) {
    signal?.throwIfAborted()
    ctx.logger.warn(`Context Curator native measurement unavailable: ${error.message}`)
  }
}

async function waitForJob(job, signal) {
  signal.throwIfAborted()
  let onAbort
  try {
    await Promise.race([job, new Promise((_, reject) => {
      onAbort = () => reject(signal.reason)
      signal.addEventListener('abort', onAbort, { once: true })
    })])
  } finally {
    if (onAbort) signal.removeEventListener('abort', onAbort)
  }
}
