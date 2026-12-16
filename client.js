window.__ModuleLoader__.load({id:`dsh-without-waiting-for-compaction`,factory:require=>{
  var module={exports:{}};var exports=module.exports;Object.defineProperty(exports,Symbol.toStringTag,{value:`Module`});
  const React = require("react");
  const ReactDOM = require("react-dom");

  const ENTRY_ID = "context-curator";
  const NS = "contextCurator";
  const DEFAULT_EXPOSURE = 7.2;
  const DEFAULT_CAPACITY = 30;
  const EXPOSURE_STOPS = [4.8, 7.2, 9.6];
  const CAPACITY_STOPS = [20, 30, 50];
  const PLUGIN_NAME = "dsh-without-waiting-for-compaction";
  const UPDATE_ROUTE = "/api/context-curator/update";
  const UPDATE_CHECK_TTL_MS = 5 * 60 * 1000;
  const UPDATE_CHECK_ERROR_TTL_MS = 60 * 1000;
  const UPDATE_ATTEMPT_KEY = "dsh-context-curator:update-attempt";
  const UPDATE_ATTEMPT_TTL_MS = 5 * 60 * 1000;

  const en = {
    title: "Context Curator policy",
    subtitle: "Pause background reviews, tune review cadence and long-term memory, and manage plugin updates.",
    triggerAria: "Open Context Curator policy",
    triggerPaused: "Paused",
    exposureLabel: "Interaction accumulation trigger",
    exposureHelp: "Adds each request's context occupancy. A review starts when the total reaches this value. The default 7.2 is about 24 requests at 30% occupancy.",
    capacityLabel: "Capacity trigger",
    capacityHelp: "A review starts when context occupancy first reaches this percentage. Later watermarks rise by 10 percentage points.",
    helpAria: "Help: {label}",
    close: "Close",
    enableLabel: "Enable Context Curator",
    enableNote: "When off, no new background reviews start and no offloads are applied. A review already in progress can finish; its staged offload can apply after you turn this back on. Settings below are kept for when you re-enable.",
    memoryLabel: "Write long-term memory",
    memoryNote: "Turn off to skip new memory entries from the next review. Offloading, originals and existing memories stay available.",
    memoryPaused: "Saved. It applies again when Context Curator is turned back on.",
    updateTitle: "Plugin update",
    updateCurrent: "Current {version}",
    updateChecking: "Checking for updates…",
    updateAvailable: "Version {version} is available.",
    updateAction: "Update to {version}",
    updateDescription: "The update restarts the plugin and may close this panel. If installation fails, DSH restores the old version.",
    updateRunning: "Updating…",
    updateLatest: "Up to date.",
    updateUnavailable: "Update checking is unavailable in this environment.",
    updateCheckFailed: "Could not check for updates.",
    updateRecheck: "Check again",
    updateDetails: "Details",
    updateBlockedIncompatible: "Version {version} requires DSH {requirement}; this DSH is {runtime}.",
    updateBlockedOrigin: "Version {version} comes from a different Git source. Update it from the plugin page.",
    updateBlockedGeneric: "This version cannot be installed from here.",
    updateUnsupported: "This installation cannot be updated here. Reinstall the latest version from the plugin market.",
    updateSuccess: "Updated to {version}.",
    updateRestart: "Installed {version}. Restart DSH to finish.",
    updateIncomplete: "The update did not finish. {version} is still installed. Check the plugin page.",
    updateRefused: "The update to {version} was refused.",
    updateRestored: "The update failed and {version} was restored.",
    updateRestoreFailed: "The update failed and the previous version could not be restored. Check the plugin page.",
    updateFailed: "The update failed.",
    updateResultUnknown: "The update result is unknown. Refresh the page to see the installed version.",
    updateAvailableBadge: "Update {version} is available",
    saveFailed: "The host did not accept these values. Try again.",
    invalidExposure: "Enter a positive number.",
    invalidCapacity: "Enter a whole number from 1 to 99.",
    readOnly: "These settings are read-only.",
    viewLabel: "Context Curator",
    viewSubtitle: "Context occupancy and curator activity.",
    viewBadge: "This run",
    chartTitle: "Context occupancy trend",
    chartAria: "Context occupancy trend over {samples} samples: latest {latest}, peak {peak}, {events} event markers.",
    chartEmpty: "No context measurements yet.",
    chartError: "Unable to load context measurements.",
    chartLatest: "Current occupancy",
    chartPeak: "Peak occupancy",
    metricWindow: "{used} / {total} tokens",
    chartFilter: "Samples",
    chartAll: "All",
    chartHint: "The occupancy line and event markers share one time range. This view keeps in-memory data from the current DSH run only: up to 320 server samples plus 120 live samples per session, cleared when DSH restarts.",
    logsTitle: "Curator activity",
    estimatedCost: "Estimated review cost",
    logsEmpty: "No trigger or offload activity yet.",
    logsHint: "Activity is also in-memory for this DSH run: up to 120 recent events per session are read, and the latest 60 visible events are shown here.",
    logsError: "Unable to load context curator activity.",
    loading: "Loading…",
    eventAdmitted: "Review triggered",
    eventStageStart: "Stage started",
    eventStageValidated: "Stage validated",
    eventReviewCompleted: "Review completed",
    eventAdopted: "Offload applied",
    eventOffloadSkipped: "Offload skipped",
    eventQueued: "Queued",
    eventPressureWaitStart: "Waiting at context pressure",
    eventPressureWaitEnd: "Pressure wait finished",
    eventTerminalFailure: "Review failed",
    eventIndexCommitted: "Experience index committed",
    eventViewChecked: "View checked",
    eventCandidateRetained: "Candidate retained",
    eventExposureRechecked: "Exposure rechecked",
    eventPolicyUpdated: "Policy updated",
    eventMeasurement: "Context measured",
    eventSessionOpened: "Review session opened",
    eventOutputNormalized: "Output normalized",
  };
  const zh = {
    title: "上下文管家策略",
    subtitle: "暂停后台审查，调整审查节奏、长期记忆与插件更新。",
    triggerAria: "打开上下文管家策略",
    triggerPaused: "已暂停",
    exposureLabel: "交互积累触发点",
    exposureHelp: "按每次请求的上下文占用累加计算，达到该值时触发一次上下文审查。默认 7.2，约等于在 30% 占用下经过 24 次请求。",
    capacityLabel: "容量触发点",
    capacityHelp: "当前上下文占用首次达到该百分比时触发审查；后续水位按 10 个百分点递增。",
    helpAria: "帮助：{label}",
    close: "关闭",
    enableLabel: "启用上下文管家",
    enableNote: "关闭后不启动新的后台审查，也不应用卸载。已经开始的一次审查会完成；其暂存的卸载可能在重新开启后生效。下面的设置会保留，开启后生效。",
    memoryLabel: "写入长期记忆",
    memoryNote: "关闭后，从下次审查起跳过长期记忆写入。上下文照常卸载，原文和已有记忆仍可查。",
    memoryPaused: "已保存。重新启用上下文管家后生效。",
    updateTitle: "插件更新",
    updateCurrent: "当前 {version}",
    updateChecking: "正在检查更新…",
    updateAvailable: "发现新版本 {version}",
    updateAction: "一键更新到 {version}",
    updateDescription: "更新会重启插件并可能关闭此面板；安装失败时 DSH 会恢复旧版本。",
    updateRunning: "正在更新…",
    updateLatest: "已是最新版本。",
    updateUnavailable: "当前环境无法检查更新。",
    updateCheckFailed: "检查更新失败。",
    updateRecheck: "重新检查",
    updateDetails: "详情",
    updateBlockedIncompatible: "新版本 {version} 需要 DSH {requirement}，当前为 {runtime}。",
    updateBlockedOrigin: "新版本 {version} 来自不同的 Git 来源，请到插件页更新。",
    updateBlockedGeneric: "此版本无法在这里更新。",
    updateUnsupported: "当前安装方式不支持这里一键更新，请从插件市场重新安装最新版本。",
    updateSuccess: "已更新到 {version}。",
    updateRestart: "已安装 {version}，重启 DSH 后生效。",
    updateIncomplete: "更新未完成，当前仍为 {version}。请到插件页查看。",
    updateRefused: "无法更新到 {version}。",
    updateRestored: "更新失败，已恢复 {version}。",
    updateRestoreFailed: "更新失败，且未能恢复旧版本，请到插件页处理。",
    updateFailed: "更新失败。",
    updateResultUnknown: "更新结果未知，请刷新页面查看当前版本。",
    updateAvailableBadge: "有可用更新 {version}",
    saveFailed: "宿主未接受这些设置，请重试。",
    invalidExposure: "请输入大于 0 的数字。",
    invalidCapacity: "请输入 1–99 的整数。",
    readOnly: "当前设置为只读。",
    viewLabel: "上下文管家",
    viewSubtitle: "上下文占用与管家活动。",
    viewBadge: "仅本次运行",
    chartTitle: "上下文占用趋势",
    chartAria: "上下文占用趋势（{samples} 个采样）：当前 {latest}，峰值 {peak}，{events} 个事件标记。",
    chartEmpty: "还没有上下文占用数据。",
    chartError: "无法加载上下文占用数据。",
    chartLatest: "当前占用",
    chartPeak: "峰值占用",
    metricWindow: "{used} / {total} tokens",
    chartFilter: "采样数",
    chartAll: "全部",
    chartHint: "占用折线和事件标记共用同一时间范围。这里只保留本次 DSH 运行的内存数据：每个会话服务端最多 320 个采样点，前端另保留 120 个实时采样点，DSH 重启后清空。",
    logsTitle: "上下文管家活动",
    estimatedCost: "审查花费（估算）",
    logsEmpty: "暂无触发或卸载记录。",
    logsHint: "日志同样只保留本次 DSH 运行的内存记录：每个会话最多读取最近 120 条活动，此处显示其中最近 60 条可见事件。",
    logsError: "无法读取上下文管家活动。",
    loading: "加载中…",
    eventAdmitted: "触发审查",
    eventStageStart: "开始审查阶段",
    eventStageValidated: "审查阶段校验通过",
    eventReviewCompleted: "审查完成",
    eventAdopted: "已应用卸载",
    eventOffloadSkipped: "跳过卸载",
    eventQueued: "已排队",
    eventPressureWaitStart: "上下文压力，等待审查",
    eventPressureWaitEnd: "压力等待结束",
    eventTerminalFailure: "审查失败",
    eventIndexCommitted: "经历索引已提交",
    eventViewChecked: "检查上下文视图",
    eventCandidateRetained: "保留候选",
    eventExposureRechecked: "重新计算积累值",
    eventPolicyUpdated: "策略已更新",
    eventMeasurement: "测量上下文占用",
    eventSessionOpened: "审查会话已打开",
    eventOutputNormalized: "输出已归一化",
  };

  const styles = `
    /* Brand mark */
    .dsh-context-curator-mark {
      box-sizing: border-box; display: inline-flex; flex: none; flex-direction: column;
      justify-content: center; gap: 2.5px; width: 28px; height: 28px; padding: 0 7px;
      border-radius: var(--dsw-radius-sm, 8px);
      background: var(--dsw-alias-state-business-primary, #4f6ef7);
      color: var(--dsw-alias-label-on-color, #fff);
    }
    .dsh-context-curator-mark-bar { display: block; height: 2px; border-radius: 999px; corner-shape: round; background: currentColor; }
    .dsh-context-curator-mark-bar:nth-child(1) { width: 100%; opacity: .98; }
    .dsh-context-curator-mark-bar:nth-child(2) { width: 74%; opacity: .78; }
    .dsh-context-curator-mark-bar:nth-child(3) { width: 48%; opacity: .56; }

    /* Composer control — quiet host-style activity trigger. */
    .dsh-context-curator-policy-trigger {
      box-sizing: border-box; display: inline-flex; align-items: center; gap: 6px; min-width: 0; height: 28px;
      padding: 0 8px 0 5px; border: 0; border-radius: var(--dsw-radius-sm, 8px);
      background: transparent; color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8));
      font: inherit; font-size: 12px; font-weight: 500; font-variant-numeric: tabular-nums; line-height: 1;
      white-space: nowrap; cursor: pointer; appearance: none;
      transition: background-color 120ms ease, color 120ms ease;
    }
    .dsh-context-curator-policy-trigger:hover:not(:disabled),
    .dsh-context-curator-policy-trigger[aria-expanded="true"]:not(:disabled) {
      background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.12));
      color: var(--dsw-alias-label-primary, #1f2328);
    }
    .dsh-context-curator-policy-trigger:focus-visible {
      outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #4f6ef7));
      outline-offset: 2px;
    }
    .dsh-context-curator-policy-trigger:disabled { cursor: default; opacity: .55; }
    .dsh-context-curator-policy-trigger.is-paused .dsh-context-curator-policy-badge {
      background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.12));
      color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8));
    }
    .dsh-context-curator-policy-label { max-width: 108px; overflow: hidden; text-overflow: ellipsis; }
    .dsh-context-curator-policy-badge {
      box-sizing: border-box; display: grid; place-items: center; width: 18px; height: 18px; flex: none;
      border-radius: 6px; background: var(--dsw-alias-state-business-tertiary, rgba(79,110,247,.14));
      color: var(--dsw-alias-state-business-primary, #4f6ef7);
      font-family: inherit; font-size: 9px; font-weight: 600; letter-spacing: .02em; line-height: 1;
    }
    .dsh-context-curator-policy-update-dot {
      width: 6px; height: 6px; flex: none; border-radius: 50%; corner-shape: round;
      background: var(--dsw-alias-state-business-primary, #4f6ef7);
    }

    /* Policy popover — menu surface, hairline elevation and 4px rhythm. */
    .dsh-context-curator-policy-panel {
      box-sizing: border-box; padding: 16px; border: 0; border-radius: var(--dsw-radius-lg, 16px);
      background: var(--dsw-specific-menu, var(--dsw-alias-bg-overlay, #fff));
      backdrop-filter: var(--dsw-menu-backdrop-filter, none);
      --dsw-elevation-stroke-color: var(--dsw-alias-border-l1, rgba(127,127,127,.18));
      --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2, rgba(127,127,127,.35));
      --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2, rgba(127,127,127,.5));
      color: var(--dsw-alias-label-primary, #1f2328);
      box-shadow: var(--dsw-elevation-prominent, 0 12px 32px rgba(0,0,0,.18));
      font-size: 13px; line-height: 1.45;
    }
    .dsh-context-curator-policy-head { display: flex; align-items: flex-start; gap: 10px; margin-bottom: 16px; }
    .dsh-context-curator-policy-head-copy { min-width: 0; flex: 1; }
    .dsh-context-curator-policy-title { margin: 0; font-size: 14px; font-weight: 600; line-height: 20px; letter-spacing: -0.01em; }
    .dsh-context-curator-policy-subtitle { margin: 3px 0 0; color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font-size: 12px; line-height: 1.45; }
    .dsh-context-curator-policy-close {
      box-sizing: border-box; flex: none; display: grid; place-items: center; width: 28px; height: 28px;
      padding: 0; border: 0; border-radius: var(--dsw-radius-sm, 8px); background: transparent;
      color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font: inherit; font-size: 18px; line-height: 1;
      cursor: pointer; appearance: none; transition: background-color 120ms ease, color 120ms ease;
    }
    .dsh-context-curator-policy-close:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.12)); color: var(--dsw-alias-label-primary, #1f2328); }
    .dsh-context-curator-policy-close:focus-visible { outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #4f6ef7)); outline-offset: 1px; }
    .dsh-context-curator-policy-close svg { display: block; width: 14px; height: 14px; }
    .dsh-context-curator-policy-field { margin-top: 16px; }
    .dsh-context-curator-policy-label-row { display: flex; align-items: center; gap: 6px; margin-bottom: 8px; }
    .dsh-context-curator-policy-field-label { font-size: 12px; font-weight: 500; line-height: 18px; }
    .dsh-context-curator-policy-help {
      box-sizing: border-box; display: grid; place-items: center; width: 18px; height: 18px; padding: 0;
      border: 1px solid var(--dsw-alias-border-l2, rgba(127,127,127,.3)); border-radius: 50%;
      corner-shape: round;
      background: transparent; color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8));
      font: inherit; font-size: 11px; line-height: 1; cursor: pointer; appearance: none;
      transition: background-color 120ms ease, color 120ms ease;
    }
    .dsh-context-curator-policy-help:hover,
    .dsh-context-curator-policy-help[aria-expanded="true"] { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.12)); color: var(--dsw-alias-label-primary, #1f2328); }
    .dsh-context-curator-policy-help:focus-visible { outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #4f6ef7)); outline-offset: 1px; }
    .dsh-context-curator-policy-help-text {
      margin: 0 0 8px; padding: 8px 10px; border-radius: var(--dsw-radius-sm, 8px);
      background: var(--dsw-alias-bg-layer-2, rgba(127,127,127,.08));
      color: var(--dsw-alias-label-secondary, rgba(80,80,80,.82)); font-size: 11px; line-height: 1.5;
    }
    .dsh-context-curator-policy-control-row { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .dsh-context-curator-policy-slider {
      position: relative; flex: 1; min-width: 0; height: 30px; margin: 0 8px;
      cursor: pointer; touch-action: none; outline: none;
    }
    .dsh-context-curator-policy-slider[aria-disabled="true"] { cursor: default; opacity: .55; }
    .dsh-context-curator-policy-slider:focus-visible {
      border-radius: 6px;
      outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #4f6ef7));
      outline-offset: 2px;
    }
    .dsh-context-curator-policy-track,
    .dsh-context-curator-policy-fill {
      position: absolute; left: 0; top: 13px; height: 4px; border-radius: 999px; corner-shape: round; pointer-events: none;
    }
    .dsh-context-curator-policy-track { right: 0; background: var(--dsw-alias-border-l3, rgba(127,127,127,.25)); }
    .dsh-context-curator-policy-fill { background: var(--dsw-alias-state-business-primary, #4f6ef7); }
    .dsh-context-curator-policy-stop {
      position: absolute; top: 13px; width: 4px; height: 4px; border-radius: 50%; corner-shape: round;
      transform: translateX(-50%); background: var(--dsw-alias-label-tertiary, rgba(80,80,80,.55));
      opacity: .7; pointer-events: none;
    }
    .dsh-context-curator-policy-stop.is-active { opacity: 0; }
    .dsh-context-curator-policy-thumb {
      position: absolute; top: 6px; width: 18px; height: 18px; border-radius: 50%; corner-shape: round;
      background: var(--dsw-alias-label-primary, #1f2328); transform: translateX(-50%);
      box-shadow: 0 1px 2px rgba(0,0,0,.25), 0 0 0 1px var(--dsw-alias-border-l2, rgba(127,127,127,.3));
      transition: transform 100ms ease, box-shadow 120ms ease; pointer-events: none;
    }
    .dsh-context-curator-policy-slider:hover .dsh-context-curator-policy-thumb,
    .dsh-context-curator-policy-slider:active .dsh-context-curator-policy-thumb {
      box-shadow: 0 1px 2px rgba(0,0,0,.28), 0 0 0 1px var(--dsw-alias-border-l3, rgba(127,127,127,.4)), 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-business-primary, #4f6ef7) 12%, transparent);
    }
    .dsh-context-curator-policy-slider:active .dsh-context-curator-policy-thumb { transform: translateX(-50%) scale(1.06); }
    .dsh-context-curator-policy-value-wrap { flex: none; display: flex; align-items: center; gap: 4px; }
    .dsh-context-curator-policy-input {
      box-sizing: border-box; width: 64px; height: 28px; padding: 0 8px;
      border: 1px solid var(--dsw-alias-border-l2, rgba(127,127,127,.3)); border-radius: var(--dsw-radius-sm, 8px);
      background: var(--dsw-alias-bg-layer-2, transparent); color: var(--dsw-alias-label-primary, #1f2328);
      font: inherit; font-size: 12px; font-variant-numeric: tabular-nums; line-height: 1; text-align: right;
      appearance: textfield; transition: border-color 120ms ease, box-shadow 120ms ease;
    }
    .dsh-context-curator-policy-input:hover:not(:disabled) { border-color: var(--dsw-alias-border-l3, rgba(127,127,127,.4)); }
    .dsh-context-curator-policy-input:focus {
      outline: none; border-color: var(--dsw-alias-state-business-primary, #4f6ef7);
      box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-business-primary, #4f6ef7) 20%, transparent);
    }
    .dsh-context-curator-policy-input:disabled { opacity: .55; }
    .dsh-context-curator-policy-input::-webkit-inner-spin-button,
    .dsh-context-curator-policy-input::-webkit-outer-spin-button { appearance: none; margin: 0; }
    .dsh-context-curator-policy-unit { color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font-size: 11px; }
    .dsh-context-curator-policy-error {
      margin: 10px 0 0; padding: 8px 10px; border-radius: var(--dsw-radius-sm, 8px);
      background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #e5484d) 9%, transparent);
      color: var(--dsw-alias-state-error-primary, #e5484d); font-size: 11px; line-height: 1.5;
    }
    .dsh-context-curator-policy-note { margin: 10px 0 0; color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font-size: 11px; line-height: 1.5; }

    /* Master switch */
    .dsh-context-curator-master {
      display: flex; align-items: flex-start; gap: 12px; margin: 0 0 16px; padding-bottom: 16px;
      border-bottom: 0.5px solid var(--dsw-alias-border-l2, rgba(127,127,127,.28));
    }
    .dsh-context-curator-master-copy { flex: 1; min-width: 0; }
    .dsh-context-curator-master-title { display: block; font-size: 12px; font-weight: 600; line-height: 18px; }
    .dsh-context-curator-master-note { margin: 4px 0 0; color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font-size: 11px; line-height: 1.5; }

    /* Long-term memory */
    .dsh-context-curator-memory {
      display: flex; align-items: flex-start; gap: 12px; margin-top: 16px; padding-top: 16px;
      border-top: 0.5px solid var(--dsw-alias-border-l2, rgba(127,127,127,.28));
    }
    .dsh-context-curator-memory-copy { flex: 1; min-width: 0; }
    .dsh-context-curator-memory-title { display: block; font-size: 12px; font-weight: 500; line-height: 18px; }
    .dsh-context-curator-memory-note { margin: 4px 0 0; color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font-size: 11px; line-height: 1.5; }
    .dsh-context-curator-switch {
      box-sizing: border-box; position: relative; flex: 0 0 auto; width: 36px; height: 20px; margin-top: 1px;
      padding: 2px; border: 0; border-radius: 999px; corner-shape: round; background: var(--dsw-alias-border-l3, rgba(127,127,127,.25));
      cursor: pointer; appearance: none; transition: background-color 120ms ease;
    }
    .dsh-context-curator-switch[aria-checked="true"] { background: var(--dsw-alias-brand-primary, #1f2328); }
    .dsh-context-curator-switch:disabled { cursor: default; opacity: .5; }
    .dsh-context-curator-switch:focus-visible {
      outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #4f6ef7));
      outline-offset: 2px;
    }
    .dsh-context-curator-switch-thumb {
      display: block; width: 16px; height: 16px; border-radius: 50%; corner-shape: round;
      background: var(--dsw-alias-switch-thumb, var(--dsw-alias-label-primary-foreground, #fff));
      transition: transform 120ms ease, background-color 120ms ease;
    }
    .dsh-context-curator-switch[aria-checked="true"] .dsh-context-curator-switch-thumb {
      background: var(--dsw-alias-label-primary-foreground, #fff); transform: translateX(16px);
    }

    /* Update footer */
    .dsh-context-curator-update {
      margin-top: 16px; padding-top: 16px;
      border-top: 0.5px solid var(--dsw-alias-border-l2, rgba(127,127,127,.28));
    }
    .dsh-context-curator-update-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 26px; }
    .dsh-context-curator-update-head-copy { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .dsh-context-curator-update-title { font-size: 12px; font-weight: 500; line-height: 18px; }
    .dsh-context-curator-update-current {
      box-sizing: border-box; display: inline-flex; align-items: center; height: 18px; padding: 0 6px;
      border-radius: 999px; corner-shape: round; background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.1));
      color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font-size: 10px; font-variant-numeric: tabular-nums;
      line-height: 1; white-space: nowrap;
    }
    .dsh-context-curator-update-recheck {
      box-sizing: border-box; flex: none; display: grid; place-items: center; width: 26px; height: 26px; padding: 0;
      border: 0; border-radius: var(--dsw-radius-sm, 8px); background: transparent;
      color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); cursor: pointer; appearance: none;
      transition: background-color 120ms ease, color 120ms ease;
    }
    .dsh-context-curator-update-recheck:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.1)); color: var(--dsw-alias-label-primary, #1f2328); }
    .dsh-context-curator-update-recheck:focus-visible { outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #4f6ef7)); outline-offset: 1px; }
    .dsh-context-curator-update-recheck:disabled { cursor: default; opacity: .55; }
    .dsh-context-curator-update-recheck svg { display: block; width: 14px; height: 14px; }
    .dsh-context-curator-update-recheck.is-busy svg { animation: dsh-context-curator-spin 900ms linear infinite; }
    .dsh-context-curator-update-status { display: flex; align-items: flex-start; gap: 8px; margin-top: 8px; color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font-size: 12px; line-height: 1.45; }
    .dsh-context-curator-update-status.is-update { color: var(--dsw-alias-label-primary, #1f2328); font-weight: 500; }
    .dsh-context-curator-update-status.is-error { color: var(--dsw-alias-state-error-primary, #e5484d); }
    .dsh-context-curator-update-status-dot {
      width: 6px; height: 6px; margin-top: 6px; flex: none; border-radius: 50%; corner-shape: round;
      background: var(--dsw-alias-label-secondary, rgba(80,80,80,.8));
    }
    .dsh-context-curator-update-status.is-ready .dsh-context-curator-update-status-dot { background: var(--dsw-alias-state-success-primary, #27a644); }
    .dsh-context-curator-update-status.is-update .dsh-context-curator-update-status-dot { background: var(--dsw-alias-state-business-primary, #4f6ef7); }
    .dsh-context-curator-update-status.is-warn .dsh-context-curator-update-status-dot { background: var(--dsw-alias-state-warn-primary, #f59e0b); }
    .dsh-context-curator-update-status.is-error .dsh-context-curator-update-status-dot { background: currentColor; }
    .dsh-context-curator-update-note { margin: 8px 0 0; color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font-size: 11px; line-height: 1.5; }
    .dsh-context-curator-update-button {
      box-sizing: border-box; width: 100%; height: 30px; margin-top: 10px; padding: 0 12px; border: 0;
      border-radius: var(--dsw-radius-sm, 8px); background: var(--dsw-alias-button-primary-fill, #1f2328);
      color: var(--dsw-alias-label-primary-foreground, #fff); font: inherit; font-size: 12px; font-weight: 500;
      cursor: pointer; appearance: none; transition: background-color 120ms ease, opacity 120ms ease;
    }
    .dsh-context-curator-update-button:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover, #34383f); }
    .dsh-context-curator-update-button:focus-visible { outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #4f6ef7)); outline-offset: 2px; }
    .dsh-context-curator-update-button:disabled { cursor: default; opacity: .5; }
    .dsh-context-curator-update-result {
      display: flex; align-items: flex-start; gap: 8px; margin-top: 10px; padding: 8px 10px;
      border-radius: var(--dsw-radius-sm, 8px); color: var(--dsw-alias-label-primary, #1f2328);
      font-size: 11px; line-height: 1.5;
    }
    .dsh-context-curator-update-result.is-success { background: color-mix(in srgb, var(--dsw-alias-state-success-primary, #27a644) 9%, transparent); }
    .dsh-context-curator-update-result.is-error { background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #e5484d) 9%, transparent); }
    .dsh-context-curator-update-result-dot {
      width: 6px; height: 6px; margin-top: 6px; flex: none; border-radius: 50%; corner-shape: round;
      background: var(--dsw-alias-state-success-primary, #27a644);
    }
    .dsh-context-curator-update-result.is-error .dsh-context-curator-update-result-dot { background: var(--dsw-alias-state-error-primary, #e5484d); }
    .dsh-context-curator-update-details { margin-top: 8px; color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font-size: 11px; line-height: 1.45; }
    .dsh-context-curator-update-details summary { width: fit-content; cursor: pointer; }
    .dsh-context-curator-update-details summary:focus-visible { outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #4f6ef7)); outline-offset: 1px; border-radius: 4px; }
    .dsh-context-curator-update-diagnostic {
      max-height: 160px; margin: 8px 0 0; padding: 8px 10px; overflow: auto;
      border: 1px solid var(--dsw-alias-border-l2, rgba(127,127,127,.28));
      border-radius: var(--dsw-radius-sm, 8px); background: var(--dsw-alias-bg-layer-2, transparent);
      color: var(--dsw-alias-label-secondary, rgba(80,80,80,.85)); white-space: pre-wrap;
      overflow-wrap: anywhere; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 10px; line-height: 1.5;
    }

    /* Standalone conversation view */
    .dsh-context-curator-view {
      box-sizing: border-box; width: 100%; height: 100%; overflow: auto;
      padding: 24px clamp(16px, 2.5vw, 28px) 40px;
      color: var(--dsw-alias-label-primary, #1f2328); font-size: 13px; line-height: 1.45;
      --dsh-scrollbar-thumb: var(--dsw-alias-scrollbar-bg-l2, rgba(127,127,127,.35));
      --dsh-scrollbar-thumb-hover: var(--dsw-alias-scrollbar-hover-l2, rgba(127,127,127,.5));
      --cc-accent: var(--dsw-alias-chart-messages, var(--dsw-alias-state-business-primary, #4f6ef7));
      --cc-event-admitted: var(--cc-accent);
      --cc-event-review: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 72%, var(--dsw-alias-label-primary, #1f2328));
      --cc-event-adopted: color-mix(in srgb, var(--dsw-alias-state-success-primary, #27a644) 72%, var(--dsw-alias-label-primary, #1f2328));
      --cc-event-skipped: var(--dsw-alias-label-secondary, #61666b);
      --cc-event-failed: var(--dsw-alias-state-error-primary, #e5484d);
    }
    .dsh-context-curator-view-inner { width: 100%; max-width: 1120px; margin: 0 auto; }
    .dsh-context-curator-view-head { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
    .dsh-context-curator-view-heading { display: flex; align-items: center; gap: 12px; min-width: 0; }
    .dsh-context-curator-view-copy { min-width: 0; }
    .dsh-context-curator-view-title { margin: 0; font-size: 18px; font-weight: 600; line-height: 24px; letter-spacing: -0.02em; }
    .dsh-context-curator-view-subtitle { margin: 2px 0 0; color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font-size: 12px; line-height: 18px; }
    .dsh-context-curator-view-badge {
      box-sizing: border-box; display: inline-flex; align-items: center; height: 22px; padding: 0 8px;
      border: 1px solid var(--dsw-alias-border-l2, rgba(127,127,127,.28)); border-radius: 999px; corner-shape: round;
      background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.08)); color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8));
      font-size: 10px; font-weight: 500; line-height: 1; white-space: nowrap;
    }
    .dsh-context-curator-metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; margin: 16px 0 0; }
    .dsh-context-curator-metric {
      box-sizing: border-box; min-width: 0; padding: 14px 16px;
      border: 1px solid var(--dsw-alias-border-l2, rgba(127,127,127,.28)); border-radius: var(--dsw-radius-md, 12px);
      background: var(--dsw-alias-bg-layer-1, transparent);
    }
    .dsh-context-curator-metric-label { margin: 0; color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font-size: 11px; line-height: 16px; }
    .dsh-context-curator-metric-value {
      display: flex; flex-direction: column; gap: 2px; margin: 6px 0 0;
      color: var(--dsw-alias-label-primary, #1f2328); font-size: 20px; font-weight: 600; line-height: 26px;
      letter-spacing: -0.02em; font-variant-numeric: tabular-nums;
    }
    .dsh-context-curator-metric-caption { color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font-size: 10px; font-weight: 400; line-height: 15px; letter-spacing: 0; }
    .dsh-context-curator-card {
      box-sizing: border-box; margin-top: 16px; padding: 16px;
      border: 1px solid var(--dsw-alias-border-l2, rgba(127,127,127,.28)); border-radius: var(--dsw-radius-md, 12px);
      background: var(--dsw-alias-bg-layer-1, transparent);
    }
    .dsh-context-curator-card-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
    .dsh-context-curator-section-title { margin: 0; font-size: 13px; font-weight: 600; line-height: 18px; }
    .dsh-context-curator-range { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .dsh-context-curator-range-label { color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font-size: 11px; line-height: 1; }
    .dsh-context-curator-segmented { display: inline-flex; align-items: center; gap: 2px; padding: 3px; border-radius: var(--dsw-radius-sm, 8px); background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.08)); }
    .dsh-context-curator-segment {
      box-sizing: border-box; height: 24px; min-width: 30px; padding: 0 8px; border: 0; border-radius: 6px;
      background: transparent; color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8));
      font: inherit; font-size: 10.5px; font-weight: 500; font-variant-numeric: tabular-nums; line-height: 1; white-space: nowrap;
      cursor: pointer; appearance: none; transition: background-color 120ms ease, color 120ms ease;
    }
    .dsh-context-curator-segment:hover { color: var(--dsw-alias-label-primary, #1f2328); }
    .dsh-context-curator-segment[aria-pressed="true"] {
      background: var(--dsw-alias-bg-layer-1, #fff); color: var(--dsw-alias-label-primary, #1f2328);
      box-shadow: var(--dsw-elevation-soft, 0 1px 2px rgba(0,0,0,.08));
    }
    .dsh-context-curator-segment:focus-visible { outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #4f6ef7)); outline-offset: -1px; }
    .dsh-context-curator-chart-wrap { min-width: 0; }
    .dsh-context-curator-chart { display: block; width: 100%; height: 220px; overflow: visible; }
    .dsh-context-curator-chart-grid { stroke: var(--dsw-alias-border-l1, rgba(127,127,127,.25)); stroke-width: 1; }
    .dsh-context-curator-chart-axis { fill: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font-size: 10px; font-variant-numeric: tabular-nums; }
    .dsh-context-curator-chart-area { fill: color-mix(in srgb, var(--cc-accent) 12%, transparent); }
    .dsh-context-curator-chart-line { fill: none; stroke: var(--cc-accent); stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
    .dsh-context-curator-chart-dot { fill: var(--cc-accent); stroke: var(--dsw-alias-bg-layer-1, #fff); stroke-width: 2; }
    .dsh-context-curator-chart-event-line { stroke: currentColor; stroke-width: 1; stroke-dasharray: 2 5; opacity: .34; }
    .dsh-context-curator-chart-event-dot { fill: currentColor; stroke: var(--dsw-alias-bg-layer-1, #fff); stroke-width: 1.2; }
    .dsh-context-curator-chart-event-ring { fill: none; stroke: currentColor; stroke-width: 1.4; }
    .dsh-context-curator-chart-event.is-admitted { color: var(--cc-event-admitted); }
    .dsh-context-curator-chart-event.is-review-completed { color: var(--cc-event-review); }
    .dsh-context-curator-chart-event.is-adopted { color: var(--cc-event-adopted); }
    .dsh-context-curator-chart-event.is-offload-skipped { color: var(--cc-event-skipped); }
    .dsh-context-curator-chart-event.is-terminal-failure { color: var(--cc-event-failed); }
    .dsh-context-curator-chart-hint,
    .dsh-context-curator-log-hint { margin: 10px 0 0; color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font-size: 10px; line-height: 1.5; }
    .dsh-context-curator-chart-legend { display: flex; flex-wrap: wrap; align-items: center; gap: 5px 12px; margin-top: 8px; color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font-size: 10px; }
    .dsh-context-curator-chart-legend-item { display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; }
    .dsh-context-curator-chart-legend-dot {
      box-sizing: border-box; display: inline-block; width: 6px; height: 6px; flex: none;
      border-radius: 999px; corner-shape: round; background: var(--dsw-alias-label-secondary);
    }
    .dsh-context-curator-chart-legend-dot.is-admitted { background: var(--cc-event-admitted); }
    .dsh-context-curator-chart-legend-dot.is-review-completed { background: var(--cc-event-review); }
    .dsh-context-curator-chart-legend-dot.is-adopted { background: var(--cc-event-adopted); }
    .dsh-context-curator-chart-legend-dot.is-offload-skipped { background: var(--cc-event-skipped); }
    .dsh-context-curator-chart-legend-dot.is-terminal-failure { background: var(--cc-event-failed); }
    .dsh-context-curator-empty {
      display: flex; align-items: center; justify-content: center; min-height: 160px; padding: 20px;
      border: 1px dashed var(--dsw-alias-border-l2, rgba(127,127,127,.3)); border-radius: var(--dsw-radius-sm, 8px);
      color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font-size: 12px; line-height: 1.5; text-align: center;
    }
    .dsh-context-curator-error { color: var(--dsw-alias-state-error-primary, #e5484d); }
    .dsh-context-curator-log-list { display: flex; flex-direction: column; max-height: 400px; overflow: auto; padding-right: 4px; }
    .dsh-context-curator-log-row {
      display: grid; grid-template-columns: 6px 60px minmax(0, 1fr); gap: 10px; align-items: start;
      padding: 10px 0; border-top: 0.5px solid var(--dsw-alias-border-l2, rgba(127,127,127,.28));
    }
    .dsh-context-curator-log-row:first-child { border-top: 0; padding-top: 2px; }
    .dsh-context-curator-log-marker {
      box-sizing: border-box; width: 6px; height: 6px; margin-top: 6px; border-radius: 50%; corner-shape: round;
      background: var(--dsw-alias-label-secondary, rgba(80,80,80,.8));
    }
    .dsh-context-curator-log-marker.is-admitted { background: var(--cc-event-admitted); }
    .dsh-context-curator-log-marker.is-review-completed { background: var(--cc-event-review); }
    .dsh-context-curator-log-marker.is-adopted { background: var(--cc-event-adopted); }
    .dsh-context-curator-log-marker.is-offload-skipped { background: var(--cc-event-skipped); }
    .dsh-context-curator-log-marker.is-terminal-failure { background: var(--cc-event-failed); }
    .dsh-context-curator-chart-legend-dot.is-adopted,
    .dsh-context-curator-log-marker.is-adopted { border-radius: 1.5px; }
    .dsh-context-curator-chart-legend-dot.is-review-completed,
    .dsh-context-curator-log-marker.is-review-completed { border-radius: 1.5px; transform: rotate(45deg); }
    .dsh-context-curator-chart-legend-dot.is-offload-skipped,
    .dsh-context-curator-log-marker.is-offload-skipped {
      border: 1.5px solid var(--cc-event-skipped); background: transparent;
    }
    .dsh-context-curator-chart-legend-dot.is-terminal-failure,
    .dsh-context-curator-log-marker.is-terminal-failure {
      border-radius: 0; clip-path: polygon(50% 0, 100% 100%, 0 100%);
    }
    .dsh-context-curator-log-time { color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font-size: 10.5px; font-variant-numeric: tabular-nums; line-height: 18px; white-space: nowrap; }
    .dsh-context-curator-log-event { font-size: 12px; font-weight: 500; line-height: 18px; }
    .dsh-context-curator-log-detail { margin-top: 2px; color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font-size: 11px; line-height: 1.45; overflow-wrap: anywhere; }

    @keyframes dsh-context-curator-spin { to { transform: rotate(360deg); } }
    @media (prefers-reduced-motion: reduce) {
      .dsh-context-curator-policy-trigger,
      .dsh-context-curator-policy-thumb,
      .dsh-context-curator-policy-input,
      .dsh-context-curator-policy-close,
      .dsh-context-curator-policy-help,
      .dsh-context-curator-switch,
      .dsh-context-curator-switch-thumb,
      .dsh-context-curator-update-recheck,
      .dsh-context-curator-update-button,
      .dsh-context-curator-segment { transition: none; }
      .dsh-context-curator-update-recheck.is-busy svg { animation: none; }
    }
  `;
  // A single style element is deliberately shared across plugin reloads. Replacing its
  // text keeps newer rules from stacking on older ones while the composer stays mounted.
  function installStyles() {
    let style = document.querySelector("style[data-dsh-context-curator-policy]");
    if (style === null) {
      style = document.createElement("style");
      style.dataset.dshContextCuratorPolicy = "";
      document.head.appendChild(style);
    }
    style.textContent = styles;
  }

  function valueOf(snapshot) {
    const value = snapshot.value ?? {};
    const exposure = Number(value.exposureThreshold);
    const capacity = Number(value.capacityTriggerPercent);
    return {
      enabled: value.enabled !== false,
      exposure: Number.isFinite(exposure) && exposure > 0 ? exposure : DEFAULT_EXPOSURE,
      capacity: Number.isInteger(capacity) && capacity >= 1 && capacity <= 99 ? capacity : DEFAULT_CAPACITY,
    };
  }

  function stopIndex(value, stops) {
    return stops.findIndex(stop => Math.abs(stop - value) < 1e-9);
  }

  function stopPosition(value, stops) {
    if (!Number.isFinite(value)) return 0;
    if (value <= stops[0]) return 0;
    if (value >= stops[stops.length - 1]) return 100;
    for (let index = 0; index < stops.length - 1; index += 1) {
      if (value <= stops[index + 1]) {
        const fraction = (value - stops[index]) / (stops[index + 1] - stops[index]);
        return ((index + fraction) / (stops.length - 1)) * 100;
      }
    }
    return 100;
  }

  function CuratorMark() {
    return React.createElement("span", {
      className: "dsh-context-curator-mark",
      "aria-hidden": "true",
    },
      React.createElement("span", { className: "dsh-context-curator-mark-bar" }),
      React.createElement("span", { className: "dsh-context-curator-mark-bar" }),
      React.createElement("span", { className: "dsh-context-curator-mark-bar" }));
  }

  function CloseIcon() {
    return React.createElement("svg", {
      viewBox: "0 0 16 16", width: 14, height: 14, fill: "none", stroke: "currentColor",
      strokeWidth: 1.5, strokeLinecap: "round", "aria-hidden": "true", focusable: "false",
    },
      React.createElement("path", { d: "M4 4l8 8" }),
      React.createElement("path", { d: "M12 4l-8 8" }));
  }

  function StopSlider({ label, stops, value, disabled, onChange, unit }) {
    const sliderRef = React.useRef(null);
    const draggingRef = React.useRef(false);
    const lastIndexRef = React.useRef(0);
    const active = stopIndex(value, stops);
    const position = stopPosition(value, stops);
    const nearest = (candidate) => {
      let index = 0;
      let distance = Infinity;
      stops.forEach((stop, position) => {
        const current = Math.abs(stop - candidate);
        if (current < distance) { distance = current; index = position; }
      });
      return index;
    };
    const selectAt = (event, commit) => {
      const element = sliderRef.current;
      if (!element) return;
      const rect = element.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      const index = Math.round(ratio * (stops.length - 1));
      if (index !== lastIndexRef.current || commit) {
        lastIndexRef.current = index;
        onChange(stops[index], commit);
      }
    };
    const finish = (event) => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      const index = lastIndexRef.current;
      if (index >= 0) onChange(stops[index], true);
      try { event.currentTarget.releasePointerCapture(event.pointerId); } catch (_error) {}
    };
    return React.createElement("div", {
      ref: sliderRef,
      className: "dsh-context-curator-policy-slider",
      role: "slider",
      tabIndex: disabled ? -1 : 0,
      "aria-label": label,
      "aria-orientation": "horizontal",
      "aria-valuemin": 0,
      "aria-valuemax": stops.length - 1,
      "aria-valuenow": active >= 0 ? active : nearest(value),
      "aria-valuetext": `${value}${unit ?? ""}`,
      "aria-disabled": disabled,
      onPointerDown: event => {
        if (disabled) return;
        event.preventDefault();
        event.currentTarget.focus();
        try { event.currentTarget.setPointerCapture(event.pointerId); } catch (_error) {}
        draggingRef.current = true;
        lastIndexRef.current = nearest(value);
        selectAt(event, false);
      },
      onPointerMove: event => {
        if (draggingRef.current) selectAt(event, false);
      },
      onPointerUp: finish,
      onPointerCancel: finish,
      onKeyDown: event => {
        if (disabled) return;
        let index = active >= 0 ? active : nearest(value);
        if (event.key === "ArrowLeft" || event.key === "ArrowDown") index = Math.max(0, index - 1);
        else if (event.key === "ArrowRight" || event.key === "ArrowUp") index = Math.min(stops.length - 1, index + 1);
        else if (event.key === "Home") index = 0;
        else if (event.key === "End") index = stops.length - 1;
        else return;
        event.preventDefault();
        lastIndexRef.current = index;
        onChange(stops[index], true);
      },
    },
      React.createElement("div", { className: "dsh-context-curator-policy-track" }),
      React.createElement("div", { className: "dsh-context-curator-policy-fill", style: { width: `${position}%` } }),
      stops.map((stop, index) => React.createElement("span", {
        key: stop,
        className: `dsh-context-curator-policy-stop${active === index ? " is-active" : ""}`,
        style: { left: `${(index / (stops.length - 1)) * 100}%` },
      })),
      React.createElement("div", { className: "dsh-context-curator-policy-thumb", style: { left: `${position}%` } }));
  }

  function errorMessageOf(change) {
    const error = change?.error;
    if (!error) return undefined;
    const message = error.diagnostic || error.code;
    return typeof message === "string" && message !== "" ? message : undefined;
  }

  function updateOutcome(answer) {
    if (!answer || answer.ok !== true) return { kind: "failed", message: answer?.error?.message };
    const value = answer.value;
    if (!value || !value.result) return { kind: "unknown" };
    const result = value.result;
    if (result.application === "applied") return { kind: "success", version: value.to };
    if (result.application === "restart-required") return { kind: "restart", version: value.to };
    if (value.restore) {
      if (value.restore.application === "applied" || value.restore.application === "restart-required") {
        return { kind: "restored", version: value.from, message: errorMessageOf(result) };
      }
      return {
        kind: "restore-failed",
        message: [errorMessageOf(result), errorMessageOf(value.restore)].filter(Boolean).join("\n") || undefined,
      };
    }
    return value.step === "check"
      ? { kind: "refused", version: value.to, message: errorMessageOf(result) }
      : { kind: "failed", version: value.to, message: errorMessageOf(result) };
  }

  function readUpdateAttempt() {
    try {
      const storage = globalThis.sessionStorage;
      if (!storage) return null;
      const text = storage.getItem(UPDATE_ATTEMPT_KEY);
      if (!text) return null;
      const value = JSON.parse(text);
      const valid = value && typeof value.from === "string" && typeof value.to === "string"
        && typeof value.at === "number";
      if (!valid || Date.now() - value.at > UPDATE_ATTEMPT_TTL_MS) {
        storage.removeItem(UPDATE_ATTEMPT_KEY);
        return null;
      }
      return value;
    } catch (_failure) {
      return null;
    }
  }

  function rememberUpdateAttempt(from, to) {
    try {
      const storage = globalThis.sessionStorage;
      if (!storage || typeof from !== "string" || typeof to !== "string") return;
      storage.setItem(UPDATE_ATTEMPT_KEY, JSON.stringify({ from, to, at: Date.now() }));
    } catch (_failure) {
      // The update still runs when session storage is unavailable.
    }
  }

  function clearUpdateAttempt() {
    try {
      globalThis.sessionStorage?.removeItem(UPDATE_ATTEMPT_KEY);
    } catch (_failure) {
      // Ignore unavailable storage.
    }
  }

  async function responseError(response) {
    try {
      const body = await response.json();
      if (body && typeof body.error === "string" && body.error !== "") return body.error;
    } catch (_failure) {
      // The host may answer without a JSON error body.
    }
    return `HTTP ${response.status}`;
  }

  function createPluginUpdater(ctx) {
    let cache;
    let pending;
    const manager = () => {
      const service = typeof ctx.get === "function" ? ctx.get("remote.pluginManager") : undefined;
      return service || (ctx.remote && ctx.remote.pluginManager);
    };
    const read = async () => {
      const pluginManager = manager();
      if (!pluginManager) return { status: "unavailable" };
      let answer;
      try {
        answer = await pluginManager.listBundles({ names: [PLUGIN_NAME] });
      } catch (failure) {
        return { status: "error", message: String(failure?.message ?? failure) };
      }
      if (!answer || answer.ok !== true) {
        return { status: "error", message: String(answer?.error?.message ?? "") };
      }
      const bundle = answer.value.find(entry => entry.name === PLUGIN_NAME);
      if (!bundle || typeof bundle.version !== "string") return { status: "unavailable" };
      let info;
      try {
        const params = new URLSearchParams({ installed: bundle.version });
        if (typeof bundle.source === "string" && bundle.source !== "") params.set("source", bundle.source);
        const response = await fetch(`${UPDATE_ROUTE}?${params.toString()}`, { cache: "no-store" });
        if (!response.ok) throw new Error(await responseError(response));
        info = await response.json();
      } catch (failure) {
        return { status: "error", installed: bundle.version, message: String(failure?.message ?? failure) };
      }
      const latest = info && typeof info.latest === "object" && info.latest !== null
        && typeof info.latest.version === "string" && typeof info.latest.spec === "string"
        ? info.latest
        : null;
      const blocked = info && typeof info.blocked === "object" && info.blocked !== null
        && typeof info.blocked.reason === "string"
        ? info.blocked
        : null;
      return {
        status: "ready",
        installed: bundle.version,
        latest,
        blocked,
        updatable: latest !== null && bundle.update === "git",
        checkedAt: Date.now(),
      };
    };
    return {
      check(force = false) {
        if (!force && cache) {
          const ttl = cache.value.status === "ready" ? UPDATE_CHECK_TTL_MS : UPDATE_CHECK_ERROR_TTL_MS;
          if (Date.now() - cache.at < ttl) return Promise.resolve(cache.value);
        }
        if (pending) return pending;
        pending = read().then(value => {
          cache = { at: Date.now(), value };
          return value;
        }).finally(() => { pending = undefined; });
        return pending;
      },
      invalidate() { cache = undefined; },
      update(info) {
        const pluginManager = manager();
        if (!pluginManager || !info?.latest || typeof info.latest.spec !== "string") {
          return Promise.reject(new Error("No update target"));
        }
        const requestId = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID() : undefined;
        return pluginManager.updateBundle(PLUGIN_NAME, info.latest.version, {
          spec: info.latest.spec,
          ...(requestId === undefined ? {} : { requestId }),
        });
      },
    };
  }

  function RefreshIcon() {
    return React.createElement("svg", {
      viewBox: "0 0 16 16", width: 14, height: 14, fill: "none", stroke: "currentColor",
      strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round",
      "aria-hidden": "true", focusable: "false",
    },
      React.createElement("path", { d: "M12.7 8a4.7 4.7 0 1 1-1.38-3.32" }),
      React.createElement("path", { d: "M12.7 3.2v3.1h-3.1" }));
  }

  function PluginUpdateSection({ update, updating, result, t, onUpdate, onRecheck }) {
    const checking = !update || update.status === "idle" || update.status === "checking";
    const installed = update && typeof update.installed === "string" ? update.installed : null;
    const busy = checking || updating;
    let tone = "neutral";
    let message = t("updateChecking");
    let role = "status";
    if (checking) {
      message = t("updateChecking");
    } else if (update.status === "unavailable") {
      message = t("updateUnavailable");
    } else if (update.status === "error") {
      tone = "error";
      message = t("updateCheckFailed");
      role = "alert";
    } else if (update.blocked) {
      tone = "warn";
      const blocked = update.blocked;
      message = blocked.reason === "incompatible"
        ? t("updateBlockedIncompatible", {
          version: blocked.version ?? "",
          requirement: blocked.requirement || "?",
          runtime: blocked.runtimeVersion || "?",
        })
        : blocked.reason === "origin"
          ? t("updateBlockedOrigin", { version: blocked.version ?? "" })
          : t("updateBlockedGeneric");
    } else if (update.latest === null) {
      tone = "ready";
      message = t("updateLatest");
    } else {
      tone = "update";
      message = t("updateAvailable", { version: update.latest.version });
    }
    const children = [
      React.createElement("div", { className: "dsh-context-curator-update-head", key: "head" },
        React.createElement("div", { className: "dsh-context-curator-update-head-copy" },
          React.createElement("span", { className: "dsh-context-curator-update-title" }, t("updateTitle")),
          installed ? React.createElement("span", {
            className: "dsh-context-curator-update-current",
            title: t("updateCurrent", { version: installed }),
          }, `v${installed}`) : null),
        React.createElement("button", {
          type: "button",
          className: `dsh-context-curator-update-recheck${checking ? " is-busy" : ""}`,
          disabled: busy,
          "aria-label": t("updateRecheck"),
          title: t("updateRecheck"),
          onClick: onRecheck,
        }, React.createElement(RefreshIcon))),
      React.createElement("div", {
        key: "status", className: `dsh-context-curator-update-status is-${tone}`, role,
      },
        React.createElement("span", { className: "dsh-context-curator-update-status-dot", "aria-hidden": "true" }),
        React.createElement("span", null, message)),
    ];
    const finished = result && (result.kind === "success" || result.kind === "restart");
    if (!checking && update.status === "ready" && update.latest && !update.blocked && !finished) {
      if (update.updatable) {
        children.push(React.createElement("p", {
          key: "description", className: "dsh-context-curator-update-note",
        }, t("updateDescription")));
        children.push(React.createElement("button", {
          key: "action", type: "button", className: "dsh-context-curator-update-button",
          disabled: updating, onClick: onUpdate,
        }, updating ? t("updateRunning") : t("updateAction", { version: update.latest.version })));
      } else {
        children.push(React.createElement("p", {
          key: "unsupported", className: "dsh-context-curator-update-note",
        }, t("updateUnsupported")));
      }
    }
    if (result) {
      const resultKeys = {
        success: "updateSuccess",
        restart: "updateRestart",
        incomplete: "updateIncomplete",
        refused: "updateRefused",
        restored: "updateRestored",
        "restore-failed": "updateRestoreFailed",
        failed: "updateFailed",
        unknown: "updateResultUnknown",
      };
      const success = result.kind === "success" || result.kind === "restart";
      children.push(React.createElement("div", {
        key: "result",
        className: `dsh-context-curator-update-result ${success ? "is-success" : "is-error"}`,
        role: success ? "status" : "alert",
        title: result.message || undefined,
      },
        React.createElement("span", { className: "dsh-context-curator-update-result-dot", "aria-hidden": "true" }),
        React.createElement("span", null,
          t(resultKeys[result.kind] || "updateFailed", result.version === undefined ? {} : { version: result.version }))));
    }
    const diagnostic = result?.message || (update && update.status === "error" ? update.message : "");
    if (diagnostic) {
      children.push(React.createElement("details", {
        key: "details", className: "dsh-context-curator-update-details",
      },
        React.createElement("summary", null, t("updateDetails")),
        React.createElement("pre", { className: "dsh-context-curator-update-diagnostic" },
          String(diagnostic).slice(0, 4000))));
    }
    return React.createElement("div", { className: "dsh-context-curator-update" }, children);
  }

  function PolicyControl(props) {
    const { policyForm, locked, t, updater } = props;
    const subscribe = React.useCallback(listener => policyForm.subscribe(listener), [policyForm]);
    const getSnapshot = React.useCallback(() => policyForm.getSnapshot(), [policyForm]);
    const snapshot = React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
    const savedValues = valueOf(snapshot);
    const [savingEnabled, setSavingEnabled] = React.useState(false);
    const [masterError, setMasterError] = React.useState("");
    const [savingMemory, setSavingMemory] = React.useState(false);
    const [open, setOpen] = React.useState(false);
    const [draft, setDraft] = React.useState({ exposure: String(savedValues.exposure), capacity: String(savedValues.capacity) });
    const [dirty, setDirty] = React.useState(false);
    const [error, setError] = React.useState("");
    const [help, setHelp] = React.useState("");
    const [position, setPosition] = React.useState(undefined);
    const [update, setUpdate] = React.useState({ status: "checking" });
    const [updating, setUpdating] = React.useState(false);
    const [updateResult, setUpdateResult] = React.useState(null);
    const idPrefix = React.useId();
    const enabledNoteId = `${idPrefix}-enabled-note`;
    const exposureHelpId = `${idPrefix}-exposure-help`;
    const capacityHelpId = `${idPrefix}-capacity-help`;
    const memoryNoteId = `${idPrefix}-memory-note`;
    const draftRef = React.useRef(draft);
    const triggerRef = React.useRef(null);
    const panelRef = React.useRef(null);
    const mountedRef = React.useRef(true);

    React.useEffect(() => { draftRef.current = draft }, [draft]);
    React.useEffect(() => {
      mountedRef.current = true;
      return () => { mountedRef.current = false };
    }, []);

    const refreshUpdate = React.useCallback(async (force = false) => {
      if (!updater) return;
      if (force) setUpdate(previous => ({ ...previous, status: "checking" }));
      try {
        const next = await updater.check(force);
        if (mountedRef.current) setUpdate(next);
      } catch (failure) {
        if (mountedRef.current) setUpdate({ status: "error", message: String(failure?.message ?? failure) });
      }
    }, [updater]);

    React.useEffect(() => { void refreshUpdate() }, [refreshUpdate]);

    React.useEffect(() => {
      if (typeof update.installed !== "string") return;
      const attempt = readUpdateAttempt();
      if (!attempt) return;
      clearUpdateAttempt();
      if (update.installed === attempt.to) {
        setUpdateResult({ kind: "success", version: attempt.to });
      } else if (update.installed === attempt.from) {
        setUpdateResult({ kind: "incomplete", version: attempt.from, to: attempt.to });
      }
    }, [update.installed]);

    const startUpdate = React.useCallback(async () => {
      if (!updater || updating || update.status !== "ready" || !update.latest || !update.updatable) return;
      rememberUpdateAttempt(update.installed, update.latest.version);
      setUpdating(true);
      setUpdateResult(null);
      try {
        const answer = await updater.update(update);
        const outcome = updateOutcome(answer);
        updater.invalidate();
        if (mountedRef.current) setUpdateResult(outcome);
        if (outcome.kind === "restart") {
          clearUpdateAttempt();
          if (mountedRef.current) {
            setUpdate(previous => ({
              ...previous,
              installed: outcome.version ?? previous.installed,
              latest: null,
              blocked: null,
              updatable: false,
            }));
          }
        }
      } catch (failure) {
        updater.invalidate();
        if (mountedRef.current) setUpdateResult({ kind: "failed", message: String(failure?.message ?? failure) });
      } finally {
        if (mountedRef.current) setUpdating(false);
      }
    }, [update, updater, updating]);

    const recheck = React.useCallback(() => { void refreshUpdate(true) }, [refreshUpdate]);

    const measure = React.useCallback(() => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return undefined;
      const margin = 12;
      const gap = 8;
      const width = Math.max(220, Math.min(390, window.innerWidth - margin * 2));
      const left = Math.max(margin, Math.min(rect.right - width, window.innerWidth - width - margin));
      const above = Math.max(0, rect.top - margin - gap);
      const below = Math.max(0, window.innerHeight - rect.bottom - margin - gap);
      const placement = above >= below ? "top" : "bottom";
      const maxHeight = Math.max(160, Math.min(640, placement === "top" ? above : below));
      return placement === "top"
        ? { left, width, bottom: Math.max(margin, window.innerHeight - rect.top + gap), maxHeight }
        : { left, width, top: Math.min(window.innerHeight - maxHeight - margin, rect.bottom + gap), maxHeight };
    }, []);

    const saveValues = React.useCallback(async candidate => {
      if (!snapshot.writable) return;
      setMasterError("");
      const exposure = Number(String(candidate.exposure).trim());
      const capacity = Number(String(candidate.capacity).trim());
      if (!Number.isFinite(exposure) || exposure <= 0) {
        setError(t("invalidExposure"));
        setDirty(false);
        return;
      }
      if (!Number.isInteger(capacity) || capacity < 1 || capacity > 99) {
        setError(t("invalidCapacity"));
        setDirty(false);
        return;
      }
      setError("");
      try {
        const accepted = await policyForm.mutate([
          { op: "set", path: ["exposureThreshold"], value: exposure },
          { op: "set", path: ["capacityTriggerPercent"], value: capacity },
        ]);
        if (!accepted) setError(t("saveFailed"));
      } catch (_failure) {
        setError(t("saveFailed"));
      }
    }, [policyForm, snapshot.writable, t]);

    const toggleMemory = React.useCallback(async next => {
      if (!snapshot.writable || savingMemory) return;
      setSavingMemory(true);
      setError("");
      setMasterError("");
      try {
        const accepted = await policyForm.mutate([{ op: "set", path: ["writeLongTermMemory"], value: next }]);
        if (!accepted) setError(t("saveFailed"));
      } catch (_failure) {
        setError(t("saveFailed"));
      } finally {
        setSavingMemory(false);
      }
    }, [policyForm, savingMemory, snapshot.writable, t]);

    const toggleEnabled = React.useCallback(async next => {
      if (!snapshot.writable || savingEnabled) return;
      setSavingEnabled(true);
      setError("");
      setMasterError("");
      try {
        const accepted = await policyForm.mutate([{ op: "set", path: ["enabled"], value: next }]);
        if (!accepted) setMasterError(t("saveFailed"));
      } catch (_failure) {
        setMasterError(t("saveFailed"));
      } finally {
        setSavingEnabled(false);
      }
    }, [policyForm, savingEnabled, snapshot.writable, t]);

    const close = React.useCallback((returnFocus = false) => {
      if (dirty) void saveValues(draftRef.current);
      setDirty(false);
      setOpen(false);
      setHelp("");
      setError("");
      setMasterError("");
      if (returnFocus) requestAnimationFrame(() => triggerRef.current?.focus());
    }, [dirty, saveValues]);

    const openPanel = React.useCallback(() => {
      if (locked || snapshot.status !== "ready") return;
      const next = { exposure: String(savedValues.exposure), capacity: String(savedValues.capacity) };
      draftRef.current = next;
      setDraft(next);
      setDirty(false);
      setError("");
      setMasterError("");
      setHelp("");
      setPosition(measure());
      setOpen(true);
      void refreshUpdate();
    }, [locked, measure, refreshUpdate, savedValues.capacity, savedValues.exposure, snapshot.status]);

    React.useEffect(() => {
      if (!open) return;
      const onPointerDown = event => {
        if (triggerRef.current?.contains(event.target) || panelRef.current?.contains(event.target)) return;
        close(false);
      };
      const onKeyDown = event => {
        if (event.key === "Escape") {
          event.preventDefault();
          close(true);
        }
      };
      const onPosition = () => setPosition(measure());
      window.addEventListener("pointerdown", onPointerDown, true);
      window.addEventListener("keydown", onKeyDown, true);
      window.addEventListener("resize", onPosition);
      window.addEventListener("scroll", onPosition, true);
      return () => {
        window.removeEventListener("pointerdown", onPointerDown, true);
        window.removeEventListener("keydown", onKeyDown, true);
        window.removeEventListener("resize", onPosition);
        window.removeEventListener("scroll", onPosition, true);
      };
    }, [close, measure, open]);

    React.useEffect(() => {
      if (!open) return;
      const first = panelRef.current?.querySelector(".dsh-context-curator-master .dsh-context-curator-switch:not(:disabled)")
        ?? panelRef.current?.querySelector(".dsh-context-curator-policy-close");
      first?.focus();
    }, [open]);

    React.useEffect(() => {
      if (!open || !dirty) return;
      const timer = setTimeout(() => { void saveValues(draftRef.current) }, 600);
      return () => clearTimeout(timer);
    }, [dirty, draft.capacity, draft.exposure, open, saveValues]);

    React.useEffect(() => {
      if (open && (locked || snapshot.status !== "ready")) close(false);
    }, [close, locked, open, snapshot.status]);

    const editDraft = (field, text) => {
      const next = { ...draftRef.current, [field]: text };
      draftRef.current = next;
      setDraft(next);
      setDirty(true);
      setError("");
    };

    const chooseStop = (field, value, commit = true) => {
      const next = { ...draftRef.current, [field]: String(value) };
      draftRef.current = next;
      setDraft(next);
      setError("");
      if (commit) {
        setDirty(false);
        void saveValues(next);
      } else {
        setDirty(true);
      }
    };

    const commitInput = () => {
      if (!dirty) return;
      setDirty(false);
      void saveValues(draftRef.current);
    };

    if (snapshot.status !== "ready") return null;

    const panel = open && position ? ReactDOM.createPortal(
      React.createElement("div", {
        ref: panelRef,
        className: "dsh-context-curator-policy-panel",
        role: "dialog",
        "aria-label": t("title"),
        style: {
          position: "fixed", left: position.left, width: position.width,
          ...(position.bottom !== undefined ? { bottom: position.bottom } : { top: position.top }),
          maxHeight: position.maxHeight, overflowY: "auto", zIndex: 2147483000,
        },
      },
        React.createElement("div", { className: "dsh-context-curator-policy-head" },
          React.createElement(CuratorMark),
          React.createElement("div", { className: "dsh-context-curator-policy-head-copy" },
            React.createElement("h2", { className: "dsh-context-curator-policy-title" }, t("title")),
            React.createElement("p", { className: "dsh-context-curator-policy-subtitle" }, t("subtitle"))),
          React.createElement("button", {
            type: "button", className: "dsh-context-curator-policy-close", "aria-label": t("close"),
            onClick: () => close(true),
          }, React.createElement(CloseIcon))),
        React.createElement("div", { className: "dsh-context-curator-master" },
          React.createElement("div", { className: "dsh-context-curator-master-copy" },
            React.createElement("span", { className: "dsh-context-curator-master-title" }, t("enableLabel")),
            React.createElement("p", { id: enabledNoteId, className: "dsh-context-curator-master-note" }, t("enableNote")),
            masterError ? React.createElement("p", { className: "dsh-context-curator-policy-error", role: "alert" }, masterError) : null),
          React.createElement("button", {
            type: "button",
            role: "switch",
            className: "dsh-context-curator-switch",
            "aria-checked": savedValues.enabled,
            "aria-busy": savingEnabled,
            "aria-label": t("enableLabel"),
            "aria-describedby": enabledNoteId,
            disabled: !snapshot.writable,
            onClick: () => { void toggleEnabled(!savedValues.enabled); },
          }, React.createElement("span", { className: "dsh-context-curator-switch-thumb", "aria-hidden": "true" }))),
        React.createElement("div", { className: "dsh-context-curator-policy-field" },
          React.createElement("div", { className: "dsh-context-curator-policy-label-row" },
            React.createElement("span", { className: "dsh-context-curator-policy-field-label" }, t("exposureLabel")),
            React.createElement("button", {
              type: "button",
              className: "dsh-context-curator-policy-help",
              "aria-label": t("helpAria", { label: t("exposureLabel") }),
              "aria-controls": exposureHelpId,
              "aria-expanded": help === "exposure",
              onClick: () => setHelp(current => current === "exposure" ? "" : "exposure"),
            }, "?")),
          React.createElement("p", {
            id: exposureHelpId,
            hidden: help !== "exposure",
            className: "dsh-context-curator-policy-help-text",
          }, t("exposureHelp")),
          React.createElement("div", { className: "dsh-context-curator-policy-control-row" },
            React.createElement(StopSlider, {
              label: t("exposureLabel"), stops: EXPOSURE_STOPS, value: Number(draft.exposure),
              disabled: !snapshot.writable,
              onChange: (value, commit) => chooseStop("exposure", value, commit),
            }),
            React.createElement("div", { className: "dsh-context-curator-policy-value-wrap" },
              React.createElement("input", {
                className: "dsh-context-curator-policy-input", type: "number", min: "0.001", max: "1000", step: "0.001",
                value: draft.exposure, disabled: !snapshot.writable,
                "aria-label": t("exposureLabel"),
                onChange: event => editDraft("exposure", event.target.value),
                onBlur: commitInput,
                onKeyDown: event => { if (event.key === "Enter") { event.preventDefault(); commitInput(); } },
              })))),
        React.createElement("div", { className: "dsh-context-curator-policy-field" },
          React.createElement("div", { className: "dsh-context-curator-policy-label-row" },
            React.createElement("span", { className: "dsh-context-curator-policy-field-label" }, t("capacityLabel")),
            React.createElement("button", {
              type: "button",
              className: "dsh-context-curator-policy-help",
              "aria-label": t("helpAria", { label: t("capacityLabel") }),
              "aria-controls": capacityHelpId,
              "aria-expanded": help === "capacity",
              onClick: () => setHelp(current => current === "capacity" ? "" : "capacity"),
            }, "?")),
          React.createElement("p", {
            id: capacityHelpId,
            hidden: help !== "capacity",
            className: "dsh-context-curator-policy-help-text",
          }, t("capacityHelp")),
          React.createElement("div", { className: "dsh-context-curator-policy-control-row" },
            React.createElement(StopSlider, {
              label: t("capacityLabel"), stops: CAPACITY_STOPS, value: Number(draft.capacity),
              disabled: !snapshot.writable,
              onChange: (value, commit) => chooseStop("capacity", value, commit),
              unit: "%",
            }),
            React.createElement("div", { className: "dsh-context-curator-policy-value-wrap" },
              React.createElement("input", {
                className: "dsh-context-curator-policy-input", type: "number", min: "1", max: "99", step: "1",
                value: draft.capacity, disabled: !snapshot.writable,
                "aria-label": t("capacityLabel"),
                onChange: event => editDraft("capacity", event.target.value),
                onBlur: commitInput,
                onKeyDown: event => { if (event.key === "Enter") { event.preventDefault(); commitInput(); } },
              }),
              React.createElement("span", { className: "dsh-context-curator-policy-unit", "aria-hidden": "true" }, "%")))),
        React.createElement("div", { className: "dsh-context-curator-memory" },
          React.createElement("div", { className: "dsh-context-curator-memory-copy" },
            React.createElement("span", { className: "dsh-context-curator-memory-title" }, t("memoryLabel")),
            React.createElement("p", { id: memoryNoteId, className: "dsh-context-curator-memory-note" },
              t(savedValues.enabled ? "memoryNote" : "memoryPaused"))),
          React.createElement("button", {
            type: "button",
            role: "switch",
            className: "dsh-context-curator-switch",
            "aria-checked": snapshot.value?.writeLongTermMemory !== false,
            "aria-busy": savingMemory,
            "aria-label": t("memoryLabel"),
            "aria-describedby": memoryNoteId,
            disabled: !snapshot.writable,
            onClick: () => { void toggleMemory(snapshot.value?.writeLongTermMemory === false); },
          }, React.createElement("span", { className: "dsh-context-curator-switch-thumb", "aria-hidden": "true" }))),
        !snapshot.writable
          ? React.createElement("p", { className: "dsh-context-curator-policy-note" }, t("readOnly"))
          : error ? React.createElement("p", { className: "dsh-context-curator-policy-error", role: "alert" }, error) : null,
        React.createElement(PluginUpdateSection, {
          update, updating, result: updateResult, t, onUpdate: startUpdate, onRecheck: recheck,
        })),
      document.body) : null;

    const updateAvailable = update.status === "ready" && update.updatable === true;
    const updateBadge = updateAvailable ? t("updateAvailableBadge", { version: update.latest.version }) : "";
    const pausedLabel = savedValues.enabled ? "" : t("triggerPaused");
    const triggerTitle = `${pausedLabel ? `${pausedLabel} · ` : ""}${t("exposureLabel")}: ${savedValues.exposure} · ${t("capacityLabel")}: ${savedValues.capacity}%`
      + (updateBadge ? ` · ${updateBadge}` : "");

    return React.createElement(React.Fragment, null,
      React.createElement("button", {
        ref: triggerRef,
        type: "button",
        className: `dsh-context-curator-policy-trigger${savedValues.enabled ? "" : " is-paused"}`,
        title: triggerTitle,
        "aria-label": `${t("triggerAria")}${pausedLabel ? ` · ${pausedLabel}` : ""}${updateBadge ? ` · ${updateBadge}` : ""}`,
        "aria-haspopup": "dialog",
        "aria-expanded": open,
        disabled: locked || snapshot.status !== "ready",
        onMouseDown: event => event.preventDefault(),
        onClick: open ? () => close(true) : openPanel,
      },
        React.createElement("span", { className: "dsh-context-curator-policy-badge", "aria-hidden": "true" }, "CC"),
        React.createElement("span", { className: "dsh-context-curator-policy-label" },
          savedValues.enabled ? `${savedValues.exposure} / ${savedValues.capacity}%` : t("triggerPaused")),
        updateAvailable ? React.createElement("span", { className: "dsh-context-curator-policy-update-dot", "aria-hidden": "true" }) : null),
      panel);
  }
  const CHART_WIDTH = 760;
  const CHART_HEIGHT = 220;
  const CHART_PAD = 34;
  const CHART_GRID = [0, 25, 50, 75, 100];

  function formatClock(time) {
    try {
      return new Date(time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    } catch (_error) { return ""; }
  }

  function asPercentRatio(value) {
    return Number.isFinite(value) ? `${(value * 100).toFixed(1)}%` : "—";
  }

  function formatTokenCount(value) {
    const amount = Number(value);
    if (!Number.isFinite(amount) || amount < 0) return "—";
    if (amount >= 1_000_000) return `${(amount / 1_000_000).toFixed(2).replace(/\.?0+$/, "")}M`;
    if (amount >= 1_000) return `${(amount / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
    return `${Math.round(amount)}`;
  }

  function formatEstimatedCost(value) {
    const amount = Number(value);
    if (!Number.isFinite(amount) || amount <= 0) return "¥0.00";
    return `≈ ¥${amount < 1 ? amount.toFixed(4) : amount.toFixed(2)}`;
  }

  const VISIBLE_LOG_EVENTS = new Set([
    "admitted", "review_completed", "adopted", "offload_skipped", "terminal_failure",
  ]);

  function activityLabel(event, t) {
    switch (event) {
      case "admitted": return t("eventAdmitted");
      case "stage_start": return t("eventStageStart");
      case "stage_validated": return t("eventStageValidated");
      case "review_completed": return t("eventReviewCompleted");
      case "adopted": return t("eventAdopted");
      case "offload_skipped": return t("eventOffloadSkipped");
      case "queued": return t("eventQueued");
      case "pressure_wait_start": return t("eventPressureWaitStart");
      case "pressure_wait_end": return t("eventPressureWaitEnd");
      case "terminal_failure": return t("eventTerminalFailure");
      case "index_committed": return t("eventIndexCommitted");
      case "view_checked": return t("eventViewChecked");
      case "offload_candidate_retained": return t("eventCandidateRetained");
      case "queued_exposure_rechecked": return t("eventExposureRechecked");
      case "policy_updated": return t("eventPolicyUpdated");
      case "measurement": return t("eventMeasurement");
      case "stage_session_opened": return t("eventSessionOpened");
      case "stage_output_normalized": return t("eventOutputNormalized");
      default: return event;
    }
  }

  function activityDetail(activity) {
    const parts = [];
    if (activity.event === "admitted" && activity.trigger) {
      if (Array.isArray(activity.trigger.reasons) && activity.trigger.reasons.length) parts.push(activity.trigger.reasons.join(" + "));
      if (Number.isFinite(activity.trigger.occupancy)) parts.push(`占用 ${asPercentRatio(activity.trigger.occupancy)}`);
      if (Array.isArray(activity.trigger.crossed_watermarks) && activity.trigger.crossed_watermarks.length) {
        parts.push(`水位 ${activity.trigger.crossed_watermarks.join(", ")}%`);
      }
    } else if (activity.event === "stage_start" || activity.event === "stage_validated" || activity.event === "stage_session_opened") {
      if (activity.stage) parts.push(activity.stage);
      if (activity.review_session) parts.push(activity.review_session);
    } else if (activity.event === "review_completed") {
      if (Array.isArray(activity.targets)) parts.push(activity.targets.length ? `${activity.targets.length} 个卸载目标` : "未卸载");
    } else if (activity.event === "adopted") {
      if (Number.isFinite(activity.offloaded_spans)) parts.push(`${activity.offloaded_spans} 个片段`);
      if (Number.isFinite(activity.occupancy)) {
        parts.push(`占用 ${asPercentRatio(activity.occupancy)}`);
      } else if (Number.isFinite(activity.tokens) && Number.isFinite(activity.window) && activity.window > 0) {
        parts.push(`占用 ${asPercentRatio(activity.tokens / activity.window)}`);
      }
    } else if (activity.event === "offload_skipped" || activity.event === "offload_candidate_retained") {
      if (activity.reason) parts.push(activity.reason);
      if (activity.ref) parts.push(activity.ref);
    } else if (activity.event === "queued") {
      if (Array.isArray(activity.reasons)) parts.push(activity.reasons.join(" + "));
      if (activity.enteredAt) parts.push(formatClock(activity.enteredAt));
    } else if (activity.event === "pressure_wait_end") {
      if (Number.isFinite(activity.elapsed_ms)) parts.push(`${(activity.elapsed_ms / 1000).toFixed(2)}s`);
    } else if (activity.event === "terminal_failure") {
      if (activity.name) parts.push(activity.name);
      if (activity.message) parts.push(activity.message);
    } else if (activity.event === "index_committed") {
      if (Number.isFinite(activity.experiences)) parts.push(`${activity.experiences} 条经历`);
    } else if (activity.event === "view_checked") {
      if (Number.isFinite(activity.requested)) parts.push(`请求 ${activity.requested}`);
      if (Number.isFinite(activity.staged)) parts.push(`应用 ${activity.staged}`);
    } else if (activity.event === "queued_exposure_rechecked") {
      if (Number.isFinite(activity.revised_queued_exposure)) parts.push(`累计 ${activity.revised_queued_exposure.toFixed(2)}`);
    } else if (activity.event === "policy_updated") {
      if (Number.isFinite(activity.exposure_threshold)) parts.push(`交互积累 ${activity.exposure_threshold}`);
      if (Number.isFinite(activity.capacity_trigger_percent)) parts.push(`容量 ${activity.capacity_trigger_percent}%`);
    } else if (activity.event === "stage_output_normalized") {
      if (activity.shape) parts.push(activity.shape);
    } else if (activity.event === "measurement") {
      if (Number.isFinite(activity.occupancy)) parts.push(`占用 ${asPercentRatio(activity.occupancy)}`);
      if (Number.isFinite(activity.tokens) && Number.isFinite(activity.window)) parts.push(`${activity.tokens} / ${activity.window} tok`);
      if (Number.isFinite(activity.native_threshold)) parts.push(`阈值 ${activity.native_threshold}`);
    }
    return parts.filter(Boolean).join(" · ");
  }

  const localSampleHistory = new Map();
  const CHART_RANGE_GRACE_MS = 2000;
  const SINGLE_SAMPLE_RANGE_MS = 60000;
  const ACTIVITY_SAMPLE_MATCH_MS = 5000;

  function eventClassName(event) {
    return String(event ?? "").replace(/_/g, "-");
  }

  function chartEventShape(event, x) {
    const y = 22;
    const ring = event === "offload_skipped";
    const className = ring
      ? "dsh-context-curator-chart-event-ring"
      : "dsh-context-curator-chart-event-dot";
    if (event === "review_completed") {
      return React.createElement("rect", {
        x: x - 3, y: y - 3, width: 6, height: 6, rx: 1,
        transform: `rotate(45 ${x} ${y})`, className,
      });
    }
    if (event === "adopted") {
      return React.createElement("rect", { x: x - 3, y: y - 3, width: 6, height: 6, rx: 1, className });
    }
    if (ring) {
      return React.createElement("circle", { cx: x, cy: y, r: 3, className });
    }
    if (event === "terminal_failure") {
      return React.createElement("path", {
        d: `M ${x} ${y - 3.6} L ${x + 3.4} ${y + 2.8} L ${x - 3.4} ${y + 2.8} Z`, className,
      });
    }
    return React.createElement("circle", { cx: x, cy: y, r: 3.2, className });
  }

  function addSampleOccupancy(activity, samples) {
    if (activity.event !== "adopted" || !samples.length) return activity;
    const activityTime = Number(activity.time_ms);
    if (!Number.isFinite(activityTime)) return activity;
    let nearest;
    let nearestDistance = Infinity;
    for (const sample of samples) {
      const sampleTime = Number(sample.time_ms);
      if (!Number.isFinite(sampleTime)) continue;
      const distance = Math.abs(sampleTime - activityTime);
      if (distance < nearestDistance) {
        nearest = sample;
        nearestDistance = distance;
      }
    }
    if (!nearest || nearestDistance > ACTIVITY_SAMPLE_MATCH_MS) return activity;
    const occupancy = Number(nearest.occupancy);
    return Number.isFinite(occupancy) ? { ...activity, occupancy } : activity;
  }

  function CuratorView({ useSession, useProjection, t }) {
    const sessionId = useSession(snapshot => snapshot.sessionId);
    const pressure = useProjection("contextPressure");
    const [data, setData] = React.useState({
      loading: true, error: "", samples: [], activities: [], estimatedCostCny: 0, hasUsage: false,
    });
    const [sampleWindow, setSampleWindow] = React.useState(50);
    const [chartWidth, setChartWidth] = React.useState(CHART_WIDTH);
    const [, bumpLocalSamples] = React.useReducer(value => value + 1, 0);
    const chartRef = React.useRef(null);
    const currentTokens = pressure?.projectedTokens ?? pressure?.pressureTokens;
    const currentWindow = pressure?.contextWindow;
    const currentOccupancy = Number.isFinite(currentTokens) && Number.isFinite(currentWindow) && currentWindow > 0
      ? currentTokens / currentWindow
      : null;

    React.useEffect(() => {
      if (currentOccupancy === null) return;
      const previous = localSampleHistory.get(sessionId) ?? [];
      const now = Date.now();
      const last = previous.at(-1);
      if (last && Math.abs(last.occupancy - currentOccupancy) < 1e-6 && now - last.time_ms < 5000) return;
      const next = [...previous, { time_ms: now, occupancy: currentOccupancy }].slice(-120);
      localSampleHistory.set(sessionId, next);
      bumpLocalSamples();
    }, [currentOccupancy, sessionId]);

    React.useEffect(() => {
      let alive = true;
      let timer;
      const load = async () => {
        try {
          const response = await fetch(`/api/context-curator/status?sessionId=${encodeURIComponent(sessionId)}`, { cache: "no-store" });
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          const next = await response.json();
          if (!alive) return;
          setData({
            loading: false,
            error: "",
            samples: Array.isArray(next.samples) ? next.samples : [],
            activities: Array.isArray(next.activities) ? next.activities : [],
            estimatedCostCny: Number(next.estimated_cost_cny) || 0,
            hasUsage: next.usage !== null && typeof next.usage === "object",
          });
        } catch (error) {
          if (alive) setData(previous => ({ ...previous, loading: false, error: String(error?.message ?? error) }));
        }
      };
      void load();
      timer = setInterval(() => { void load(); }, 2000);
      return () => { alive = false; clearInterval(timer); };
    }, [sessionId]);

    React.useEffect(() => {
      const node = chartRef.current;
      if (!node || typeof ResizeObserver === "undefined") return;
      const update = () => {
        const next = Math.max(240, Math.round(node.getBoundingClientRect().width));
        setChartWidth(previous => previous === next ? previous : next);
      };
      update();
      const observer = new ResizeObserver(update);
      observer.observe(node);
      return () => observer.disconnect();
    }, []);

    const localSamples = localSampleHistory.get(sessionId) ?? [];
    const allSamples = [...data.samples, ...localSamples]
      .filter(sample => Number.isFinite(Number(sample.time_ms)))
      .sort((left, right) => Number(left.time_ms) - Number(right.time_ms));
    const samples = sampleWindow > 0 ? allSamples.slice(-sampleWindow) : allSamples;
    const latest = allSamples.at(-1)?.occupancy ?? 0;
    const peak = allSamples.length ? Math.max(...allSamples.map(sample => Number(sample.occupancy) || 0)) : 0;
    const yFor = occupancy => CHART_HEIGHT - CHART_PAD - Math.max(0, Math.min(1, Number(occupancy) || 0)) * (CHART_HEIGHT - CHART_PAD * 2);

    const visibleEvents = data.activities
      .filter(activity => VISIBLE_LOG_EVENTS.has(activity.event))
      .filter(activity => Number.isFinite(Number(activity.time_ms)))
      .map(activity => addSampleOccupancy(activity, allSamples));
    let rangeStart = samples.length ? Number(samples[0].time_ms) : null;
    let rangeEnd = samples.length ? Number(samples.at(-1).time_ms) : null;
    let scopedEvents = visibleEvents;
    if (samples.length) {
      const scopeStart = rangeStart - CHART_RANGE_GRACE_MS;
      const scopeEnd = rangeEnd + CHART_RANGE_GRACE_MS;
      scopedEvents = visibleEvents.filter(activity => {
        const time = Number(activity.time_ms);
        return time >= scopeStart && time <= scopeEnd;
      });
      if (scopedEvents.length) {
        rangeStart = Math.min(rangeStart, ...scopedEvents.map(activity => Number(activity.time_ms)));
        rangeEnd = Math.max(rangeEnd, ...scopedEvents.map(activity => Number(activity.time_ms)));
      }
    }
    if (samples.length && !(rangeEnd > rangeStart)) {
      rangeStart -= SINGLE_SAMPLE_RANGE_MS;
      rangeEnd += SINGLE_SAMPLE_RANGE_MS;
    }
    const hasRange = samples.length > 0 && Number.isFinite(rangeStart) && Number.isFinite(rangeEnd) && rangeEnd > rangeStart;
    const xForTime = time => hasRange
      ? CHART_PAD + ((Number(time) - rangeStart) / (rangeEnd - rangeStart)) * (chartWidth - CHART_PAD * 2)
      : chartWidth / 2;
    const points = samples.map(sample => ({ x: xForTime(sample.time_ms), y: yFor(sample.occupancy) }));
    const line = points.map(point => `${point.x},${point.y}`).join(" ");
    const area = points.length > 1
      ? `M ${points[0].x} ${CHART_HEIGHT - CHART_PAD} L ${points.map(point => `${point.x} ${point.y}`).join(" L ")} L ${points.at(-1).x} ${CHART_HEIGHT - CHART_PAD} Z`
      : "";
    const last = points.at(-1);
    const chartActivities = scopedEvents.slice(-60);
    const eventMarkers = samples.length
      ? chartActivities.map((activity, index) => ({
        activity,
        index,
        x: Math.max(CHART_PAD, Math.min(chartWidth - CHART_PAD, xForTime(activity.time_ms))),
      }))
      : [];
    const markerEvents = [...new Set(chartActivities.map(activity => activity.event))];
    const displayActivities = visibleEvents.slice(-60).reverse();
    const xTicks = hasRange ? [rangeStart, (rangeStart + rangeEnd) / 2, rangeEnd] : [];
    const xTickAnchors = ["start", "middle", "end"];
    const chartLabel = t("chartAria", {
      samples: samples.length,
      latest: asPercentRatio(samples.at(-1)?.occupancy ?? 0),
      peak: asPercentRatio(samples.length ? Math.max(...samples.map(sample => Number(sample.occupancy) || 0)) : 0),
      events: chartActivities.length,
    });

    const chart = !samples.length
      ? data.error
        ? React.createElement("div", {
          className: "dsh-context-curator-empty dsh-context-curator-error", role: "alert", title: data.error,
        }, t("chartError"))
        : React.createElement("div", {
          className: "dsh-context-curator-empty", role: "status",
        }, data.loading ? t("loading") : t("chartEmpty"))
      : React.createElement(React.Fragment, null,
        React.createElement("svg", {
          className: "dsh-context-curator-chart", viewBox: `0 0 ${chartWidth} ${CHART_HEIGHT}`,
          role: "img", "aria-label": chartLabel,
        },
          CHART_GRID.map(value => React.createElement("g", { key: value },
            React.createElement("line", {
              x1: CHART_PAD, x2: chartWidth - CHART_PAD, y1: yFor(value / 100), y2: yFor(value / 100),
              className: "dsh-context-curator-chart-grid",
            }),
            React.createElement("text", {
              x: CHART_PAD - 7, y: yFor(value / 100) + 3, textAnchor: "end",
              className: "dsh-context-curator-chart-axis",
            }, `${value}%`))),
          area ? React.createElement("path", { className: "dsh-context-curator-chart-area", d: area }) : null,
          points.length > 1 ? React.createElement("polyline", { className: "dsh-context-curator-chart-line", points: line }) : null,
          last ? React.createElement("circle", { className: "dsh-context-curator-chart-dot", cx: last.x, cy: last.y, r: 4 }) : null,
          eventMarkers.map(marker => {
            const activity = marker.activity;
            const title = [formatClock(activity.time_ms), activityLabel(activity.event, t), activityDetail(activity)]
              .filter(Boolean).join(" · ");
            return React.createElement("g", {
              key: `${activity.time_ms}-${activity.event}-${marker.index}`,
              className: `dsh-context-curator-chart-event is-${eventClassName(activity.event)}`,
            },
              React.createElement("title", null, title),
              React.createElement("line", {
                x1: marker.x, x2: marker.x, y1: 22, y2: CHART_HEIGHT - CHART_PAD,
                className: "dsh-context-curator-chart-event-line",
              }),
              chartEventShape(activity.event, marker.x));
          }),
          xTicks.map((tick, index) => React.createElement("text", {
            key: `tick-${index}`, x: xForTime(tick), y: CHART_HEIGHT - 9,
            textAnchor: xTickAnchors[index], className: "dsh-context-curator-chart-axis",
          }, formatClock(tick)))),
        React.createElement("p", { className: "dsh-context-curator-chart-hint" }, t("chartHint")),
        markerEvents.length ? React.createElement("div", { className: "dsh-context-curator-chart-legend" },
          markerEvents.map(event => React.createElement("span", { key: event, className: "dsh-context-curator-chart-legend-item" },
            React.createElement("span", { className: `dsh-context-curator-chart-legend-dot is-${eventClassName(event)}` }),
            activityLabel(event, t)))) : null);

    const logBody = data.error
      ? React.createElement("div", {
        className: "dsh-context-curator-empty dsh-context-curator-error", role: "alert",
      }, `${t("logsError")} ${data.error}`)
      : !displayActivities.length
        ? React.createElement("div", {
          className: "dsh-context-curator-empty", role: "status",
        }, data.loading ? t("loading") : t("logsEmpty"))
        : React.createElement("div", { className: "dsh-context-curator-log-list" },
          displayActivities.map((activity, index) => {
            const detail = activityDetail(activity);
            return React.createElement("div", { className: "dsh-context-curator-log-row", key: `${activity.time_ms}-${activity.event}-${index}` },
              React.createElement("span", {
                className: `dsh-context-curator-log-marker is-${eventClassName(activity.event)}`,
                "aria-hidden": "true",
              }),
              React.createElement("div", { className: "dsh-context-curator-log-time" }, formatClock(activity.time_ms)),
              React.createElement("div", null,
                React.createElement("div", { className: "dsh-context-curator-log-event" }, activityLabel(activity.event, t)),
                detail ? React.createElement("div", { className: "dsh-context-curator-log-detail" }, detail) : null));
          }));
    const logHint = !data.loading && !data.error
      ? React.createElement("p", { className: "dsh-context-curator-log-hint" }, t("logsHint"))
      : null;
    const liveOccupancy = currentOccupancy ?? (samples.length ? latest : null);
    const metricWindow = Number.isFinite(currentTokens) && Number.isFinite(currentWindow) && currentWindow > 0
      ? t("metricWindow", { used: formatTokenCount(currentTokens), total: formatTokenCount(currentWindow) })
      : "";
    const metricCost = data.loading || data.error || !data.hasUsage ? "—" : formatEstimatedCost(data.estimatedCostCny);
    const rangeControl = React.createElement("div", { className: "dsh-context-curator-range" },
      React.createElement("span", { className: "dsh-context-curator-range-label" }, t("chartFilter")),
      React.createElement("div", { className: "dsh-context-curator-segmented", role: "group", "aria-label": t("chartFilter") },
        [20, 50, 100, 0].map(value => React.createElement("button", {
          key: String(value), type: "button", className: "dsh-context-curator-segment",
          "aria-pressed": sampleWindow === value,
          onClick: () => setSampleWindow(value),
        }, value === 0 ? t("chartAll") : String(value)))));
    const metrics = React.createElement("dl", { className: "dsh-context-curator-metrics" },
      React.createElement("div", { className: "dsh-context-curator-metric" },
        React.createElement("dt", { className: "dsh-context-curator-metric-label" }, t("chartLatest")),
        React.createElement("dd", { className: "dsh-context-curator-metric-value" },
          asPercentRatio(liveOccupancy),
          metricWindow ? React.createElement("span", { className: "dsh-context-curator-metric-caption" }, metricWindow) : null)),
      React.createElement("div", { className: "dsh-context-curator-metric" },
        React.createElement("dt", { className: "dsh-context-curator-metric-label" }, t("chartPeak")),
        React.createElement("dd", { className: "dsh-context-curator-metric-value" }, samples.length ? asPercentRatio(peak) : "—")),
      React.createElement("div", { className: "dsh-context-curator-metric" },
        React.createElement("dt", { className: "dsh-context-curator-metric-label" }, t("estimatedCost")),
        React.createElement("dd", { className: "dsh-context-curator-metric-value" }, metricCost)));
    return React.createElement("div", { className: "dsh-context-curator-view" },
      React.createElement("div", { className: "dsh-context-curator-view-inner" },
        React.createElement("div", { className: "dsh-context-curator-view-head" },
          React.createElement("div", { className: "dsh-context-curator-view-heading" },
            React.createElement(CuratorMark),
            React.createElement("div", { className: "dsh-context-curator-view-copy" },
              React.createElement("h2", { className: "dsh-context-curator-view-title" }, t("viewLabel")),
              React.createElement("p", { className: "dsh-context-curator-view-subtitle" }, t("viewSubtitle")))),
          React.createElement("span", { className: "dsh-context-curator-view-badge" }, t("viewBadge"))),
        metrics,
        React.createElement("section", { className: "dsh-context-curator-card" },
          React.createElement("div", { className: "dsh-context-curator-card-head" },
            React.createElement("h3", { className: "dsh-context-curator-section-title" }, t("chartTitle")),
            rangeControl),
          React.createElement("div", { className: "dsh-context-curator-chart-wrap", ref: chartRef }, chart)),
        React.createElement("section", { className: "dsh-context-curator-card" },
          React.createElement("div", { className: "dsh-context-curator-card-head" },
            React.createElement("h3", { className: "dsh-context-curator-section-title" }, t("logsTitle"))),
          logBody,
          logHint)));
  }
  function apply(ctx) {
    installStyles();
    const t = ctx.locale.bind(NS);
    ctx.effect(() => ctx.locale.register(NS, { zh, en }), "context-curator: locale");
    const updater = createPluginUpdater(ctx);
    const policyForm = ctx.configForms.get(ENTRY_ID);
    ctx.effect(
      () => ctx.configForms.whileServed([ENTRY_ID], () => ctx.slots.inject("conversation.input.activity", () => ctx.slots.register({
        name: "conversation.input.activity",
        locale: NS,
        inject: () => ({ policyForm, updater }),
      }, PolicyControl))),
      "context-curator: composer policy control");
    ctx.effect(() => ctx.slots.inject("conversation.view", () => ctx.slots.register({
      name: "conversation.view",
      id: "context-curator",
      order: 20,
      locale: NS,
      label: () => t("viewLabel"),
      inject: () => ({}),
    }, CuratorView)), "context-curator: conversation view");
  }

  exports.apply = apply;
  exports.inject = ["locale", "slots", "configForms", "remote", "remote.pluginManager"];
  return module.exports;
}});
