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
    subtitle: "Choose when to review context and whether to write long-term memory.",
    triggerAria: "Open Context Curator policy",
    exposureLabel: "Interaction accumulation trigger",
    exposureHelp: "Adds each request's context occupancy. A review starts when the total reaches this value. The default 7.2 is about 24 requests at 30% occupancy.",
    capacityLabel: "Capacity trigger",
    capacityHelp: "A review starts when context occupancy first reaches this percentage. Later watermarks rise by 10 percentage points.",
    close: "Close",
    memoryLabel: "Write long-term memory",
    memoryNote: "Turn off to skip new memory entries from the next review. Offloading, originals and existing memories stay available.",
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
    viewSubtitle: "Context review and offload activity.",
    chartTitle: "Context occupancy trend",
    chartEmpty: "No context measurements yet.",
    chartLatest: "Latest",
    chartPeak: "Peak",
    chartFilter: "Recent",
    chartAll: "All retained",
    chartHint: "The occupancy line and event markers share one time range. This view keeps in-memory data from the current DSH run only: up to 320 server samples plus 120 live samples per session, cleared when DSH restarts.",
    logsTitle: "Curator activity",
    estimatedCost: "Estimated cost",
    logsEmpty: "No trigger or offload activity yet.",
    logsEmptyRange: "No trigger or offload activity in this chart range.",
    logsHint: "Activity is also in-memory for this DSH run: up to 120 recent events per session are read, and the latest 60 visible events are shown here.",
    logsError: "Unable to load Curator activity.",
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
    subtitle: "调整审查和卸载的频率，选择是否写入长期记忆。",
    triggerAria: "打开上下文管家策略",
    exposureLabel: "交互积累触发点",
    exposureHelp: "按每次请求的上下文占用累加计算，达到该值时触发一次上下文审查。默认 7.2，约等于在 30% 占用下经过 24 次请求。",
    capacityLabel: "容量触发点",
    capacityHelp: "当前上下文占用首次达到该百分比时触发审查；后续水位按 10 个百分点递增。",
    close: "关闭",
    memoryLabel: "写入长期记忆",
    memoryNote: "关闭后，从下次审查起跳过长期记忆写入。上下文照常卸载，原文和已有记忆仍可查。",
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
    viewSubtitle: "上下文审查与卸载活动。",
    chartTitle: "上下文占用趋势",
    chartEmpty: "还没有上下文占用数据。",
    chartLatest: "当前",
    chartPeak: "峰值",
    chartFilter: "最近",
    chartAll: "全部保留",
    chartHint: "占用折线和事件标记共用同一时间范围。这里只保留本次 DSH 运行的内存数据：每个会话服务端最多 320 个采样点，前端另保留 120 个实时采样点，DSH 重启后清空。",
    logsTitle: "管家日志活动",
    estimatedCost: "累计花费（估算）",
    logsEmpty: "暂无触发或卸载记录。",
    logsEmptyRange: "当前趋势时间范围内暂无触发或卸载记录。",
    logsHint: "日志同样只保留本次 DSH 运行的内存记录：每个会话最多读取最近 120 条活动，此处显示其中最近 60 条可见事件。",
    logsError: "无法读取管家日志活动。",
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
    .dsh-context-curator-policy-trigger {
      display: inline-flex; align-items: center; gap: 6px; height: 28px; padding: 0 9px;
      border: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,.28));
      border-radius: 999px; background: var(--dsw-specific-selector, rgba(127,127,127,.08));
      color: var(--dsw-alias-label-primary, currentColor); font: inherit; font-size: 12px;
      line-height: 1; cursor: pointer; white-space: nowrap; min-width: 0;
    }
    .dsh-context-curator-policy-trigger:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.14)); }
    .dsh-context-curator-policy-trigger:focus-visible { outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #4f46e5)); outline-offset: 2px; }
    .dsh-context-curator-policy-trigger:disabled { cursor: default; opacity: .55; }
    .dsh-context-curator-policy-badge {
      display: grid; place-items: center; width: 16px; height: 16px; flex: none;
      border-radius: 999px; background: #5b5bd6; color: #fff; font-size: 10px; font-weight: 700;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }
    .dsh-context-curator-policy-label { max-width: 108px; overflow: hidden; text-overflow: ellipsis; }
    .dsh-context-curator-policy-panel {
      box-sizing: border-box; padding: 14px; border-radius: 14px;
      border: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,.28));
      background: var(--dsw-alias-bg-module-platform, #fff); color: var(--dsw-alias-label-primary, #1f2328);
      box-shadow: 0 12px 38px rgba(0,0,0,.2); font-size: 13px; line-height: 1.45;
    }
    .dsh-context-curator-policy-head { display: flex; align-items: flex-start; gap: 10px; margin-bottom: 13px; }
    .dsh-context-curator-policy-head-copy { min-width: 0; flex: 1; }
    .dsh-context-curator-policy-title { margin: 0; font-size: 14px; font-weight: 600; }
    .dsh-context-curator-policy-subtitle { margin: 3px 0 0; color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font-size: 12px; }
    .dsh-context-curator-policy-close {
      flex: none; width: 24px; height: 24px; padding: 0; border: 0; border-radius: 7px;
      background: transparent; color: inherit; cursor: pointer; font-size: 16px; line-height: 1;
    }
    .dsh-context-curator-policy-close:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.14)); }
    .dsh-context-curator-policy-field { margin-top: 15px; }
    .dsh-context-curator-policy-label-row { display: flex; align-items: center; gap: 6px; margin-bottom: 7px; }
    .dsh-context-curator-policy-field-label { font-size: 12px; font-weight: 600; }
    .dsh-context-curator-policy-help {
      width: 18px; height: 18px; padding: 0; border: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,.36));
      border-radius: 50%; background: transparent; color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8));
      font: inherit; font-size: 11px; line-height: 1; cursor: pointer; display: grid; place-items: center;
    }
    .dsh-context-curator-policy-help:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.12)); color: var(--dsw-alias-label-primary, inherit); }
    .dsh-context-curator-policy-help:focus-visible { outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #5b5bd6)); outline-offset: 1px; }
    .dsh-context-curator-policy-help-text {
      margin: 0 0 8px; padding: 7px 9px; border-radius: 7px; line-height: 1.45;
      background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.1));
      color: var(--dsw-alias-label-secondary, rgba(80,80,80,.82)); font-size: 11px;
    }
    .dsh-context-curator-policy-control-row { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .dsh-context-curator-policy-slider {
      position: relative; flex: 1; min-width: 0; height: 32px; margin: 0 9px;
      cursor: grab; touch-action: none; outline: none;
    }
    .dsh-context-curator-policy-slider:active { cursor: grabbing; }
    .dsh-context-curator-policy-slider:focus-visible {
      border-radius: 8px;
      outline: 2px solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary, #5b5bd6));
      outline-offset: 3px;
    }
    .dsh-context-curator-policy-track,
    .dsh-context-curator-policy-fill {
      position: absolute; left: 0; top: 13px; height: 6px; border-radius: 999px; pointer-events: none;
    }
    .dsh-context-curator-policy-track { right: 0; background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.2)); }
    .dsh-context-curator-policy-fill { background: var(--dsw-alias-label-primary, currentColor); }
    .dsh-context-curator-policy-thumb {
      position: absolute; top: 7px; width: 18px; height: 18px; border-radius: 50%;
      background: var(--dsw-alias-label-primary, currentColor); transform: translateX(-50%);
      box-shadow: 0 2px 7px rgba(0,0,0,.35); pointer-events: none;
    }
    .dsh-context-curator-policy-stop {
      position: absolute; top: 13px; width: 6px; height: 6px; border-radius: 50%;
      transform: translateX(-50%); pointer-events: none; opacity: .62;
      background: var(--dsw-alias-label-secondary, rgba(80,80,80,.55));
    }
    .dsh-context-curator-policy-stop.is-active { opacity: 1; background: var(--dsw-alias-bg-module-platform, #fff); }
    .dsh-context-curator-policy-value-wrap { flex: none; display: flex; align-items: center; gap: 4px; }
    .dsh-context-curator-policy-input {
      box-sizing: border-box; width: 68px; height: 30px; padding: 0 8px;
      border: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,.32));
      border-radius: 8px; background: var(--dsw-alias-bg-module-platform, transparent); color: inherit;
      font: inherit; font-size: 13px; text-align: right;
    }
    .dsh-context-curator-policy-input:focus { outline: 2px solid var(--dsw-alias-state-business-primary, #5b5bd6); outline-offset: -1px; }
    .dsh-context-curator-policy-input:disabled { opacity: .55; }
    .dsh-context-curator-policy-unit { color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font-size: 12px; }
    .dsh-context-curator-policy-error { margin: 10px 0 0; color: var(--dsw-alias-state-error-primary, #c62828); font-size: 12px; }
    .dsh-context-curator-policy-update-dot {
      width: 7px; height: 7px; flex: none; border-radius: 50%;
      background: var(--dsw-alias-button-info-fill, #4f6ef7);
    }
    .dsh-context-curator-memory { display: flex; gap: 7px; align-items: center; margin-top: 15px; font-size: 12px; font-weight: 600; cursor: pointer; }
    .dsh-context-curator-memory input { margin: 0; accent-color: var(--dsw-alias-brand-primary, #5166db); }
    .dsh-context-curator-policy-note { margin: 10px 0 0; color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font-size: 12px; }
    .dsh-context-curator-update {
      margin-top: 15px; padding-top: 12px;
      border-top: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,.2));
    }
    .dsh-context-curator-update-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
    .dsh-context-curator-update-title { font-size: 12px; font-weight: 600; }
    .dsh-context-curator-update-current {
      color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font-size: 11px;
      font-variant-numeric: tabular-nums; white-space: nowrap;
    }
    .dsh-context-curator-update-note {
      margin: 6px 0 0; color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8));
      font-size: 12px; line-height: 1.4;
    }
    .dsh-context-curator-update-note.dsh-context-curator-update-error { color: var(--dsw-alias-state-error-primary, #c62828); }
    .dsh-context-curator-update-note.dsh-context-curator-update-success { color: var(--dsw-alias-state-success-primary, #15803d); }
    .dsh-context-curator-update-button {
      box-sizing: border-box; width: 100%; height: 30px; margin-top: 8px; border: 0; border-radius: 8px;
      background: var(--dsw-alias-button-primary-fill, #5b5bd6); color: var(--dsw-alias-label-primary-foreground, #fff);
      font: inherit; font-size: 12px; font-weight: 600; cursor: pointer;
    }
    .dsh-context-curator-update-button:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover, #4b4bc2); }
    .dsh-context-curator-update-button:disabled { opacity: .55; cursor: default; }
    .dsh-context-curator-update-recheck {
      display: block; margin-top: 8px; padding: 0; border: 0; background: transparent;
      color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font: inherit; font-size: 11px;
      cursor: pointer; text-decoration: underline; text-underline-offset: 2px;
    }
    .dsh-context-curator-update-recheck:hover { color: var(--dsw-alias-label-primary, inherit); }
    .dsh-context-curator-update-details {
      margin-top: 6px; color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font-size: 11px;
    }
    .dsh-context-curator-update-details summary { cursor: pointer; }
    .dsh-context-curator-update-diagnostic {
      max-height: 160px; margin: 6px 0 0; padding: 7px 8px; overflow: auto; border-radius: 7px;
      background: var(--dsw-alias-interactive-bg-hover, rgba(127,127,127,.1));
      color: var(--dsw-alias-label-secondary, rgba(80,80,80,.85)); white-space: pre-wrap;
      overflow-wrap: anywhere; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 10px;
    }
    .dsh-context-curator-view {
      box-sizing: border-box; height: 100%; overflow: auto; padding: 20px 22px 28px;
      color: var(--dsw-alias-label-primary, #1f2328);
    }
    .dsh-context-curator-view-head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; }
    .dsh-context-curator-view-title { margin: 0; font-size: 17px; font-weight: 650; letter-spacing: .01em; }
    .dsh-context-curator-view-subtitle { margin: 4px 0 0; color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font-size: 12px; }
    .dsh-context-curator-card {
      margin-top: 16px; padding: 15px; border-radius: 12px;
      border: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,.24));
      background: var(--dsw-alias-bg-module-platform, rgba(127,127,127,.03));
      box-sizing: border-box;
    }
    .dsh-context-curator-card-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 10px; }
    .dsh-context-curator-section-title { margin: 0; font-size: 13px; font-weight: 600; }
    .dsh-context-curator-chart-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; min-height: 24px; line-height: 1.2; color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font-size: 11px; }
    .dsh-context-curator-chart-meta > span { display: inline-flex; align-items: center; height: 24px; white-space: nowrap; }
    .dsh-context-curator-chart-meta strong { color: var(--dsw-alias-label-primary, inherit); font-weight: 600; }
    .dsh-context-curator-chart { display: block; width: 100%; height: 220px; overflow: visible; }
    .dsh-context-curator-chart-grid { stroke: var(--dsw-alias-border-l1, rgba(127,127,127,.25)); stroke-width: 1; }
    .dsh-context-curator-chart-axis { fill: var(--dsw-alias-label-caption, rgba(80,80,80,.65)); font-size: 10px; font-variant-numeric: tabular-nums; }
    .dsh-context-curator-chart-area { fill: rgba(91,91,214,.16); }
    .dsh-context-curator-chart-line { fill: none; stroke: var(--dsw-alias-state-business-primary, #5b5bd6); stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
    .dsh-context-curator-chart-dot { fill: var(--dsw-alias-state-business-primary, #5b5bd6); }
    .dsh-context-curator-chart-event-line { stroke: currentColor; stroke-width: 1; stroke-dasharray: 2 5; opacity: .42; }
    .dsh-context-curator-chart-event-dot { fill: currentColor; stroke: var(--dsw-alias-bg-module-platform, #fff); stroke-width: 1.2; }
    .dsh-context-curator-chart-event.is-admitted { color: #818cf8; }
    .dsh-context-curator-chart-event.is-review-completed { color: #f59e0b; }
    .dsh-context-curator-chart-event.is-adopted { color: #22c55e; }
    .dsh-context-curator-chart-event.is-offload-skipped { color: #94a3b8; }
    .dsh-context-curator-chart-event.is-terminal-failure { color: #ef4444; }
    .dsh-context-curator-chart-hint, .dsh-context-curator-log-hint { margin: 7px 0 0; color: var(--dsw-alias-label-caption, rgba(80,80,80,.65)); font-size: 10px; line-height: 1.45; }
    .dsh-context-curator-chart-legend { display: flex; flex-wrap: wrap; align-items: center; gap: 5px 12px; margin-top: 5px; color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font-size: 10px; }
    .dsh-context-curator-chart-legend-item { display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; }
    .dsh-context-curator-chart-legend-dot { display: inline-block; width: 6px; height: 6px; flex: none; border-radius: 999px; }
    .dsh-context-curator-chart-legend-dot.is-admitted { background: #818cf8; }
    .dsh-context-curator-chart-legend-dot.is-review-completed { background: #f59e0b; }
    .dsh-context-curator-chart-legend-dot.is-adopted { background: #22c55e; }
    .dsh-context-curator-chart-legend-dot.is-offload-skipped { background: #94a3b8; }
    .dsh-context-curator-chart-legend-dot.is-terminal-failure { background: #ef4444; }
    .dsh-context-curator-empty { padding: 28px 8px; text-align: center; color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font-size: 12px; }
    .dsh-context-curator-error { color: var(--dsw-alias-state-error-primary, #c62828); }
    .dsh-context-curator-log-list { max-height: 330px; overflow: auto; padding-right: 4px; }
    .dsh-context-curator-log-row {
      display: grid; grid-template-columns: 74px minmax(0, 1fr); gap: 12px;
      padding: 8px 0; border-top: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,.16));
    }
    .dsh-context-curator-log-row:first-child { border-top: 0; padding-top: 0; }
    .dsh-context-curator-log-time { color: var(--dsw-alias-label-caption, rgba(80,80,80,.65)); font-size: 11px; font-variant-numeric: tabular-nums; }
    .dsh-context-curator-log-event { font-size: 12px; font-weight: 600; }
    .dsh-context-curator-log-detail { margin-top: 2px; color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font-size: 11px; line-height: 1.4; overflow-wrap: anywhere; }
    .dsh-context-curator-log-raw { margin-top: 2px; color: var(--dsw-alias-label-caption, rgba(80,80,80,.6)); font-size: 10px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }    .dsh-context-curator-chart-filter { display: flex; align-items: center; height: 24px; line-height: 1; gap: 5px; color: var(--dsw-alias-label-secondary, rgba(80,80,80,.8)); font-size: 11px; }
    .dsh-context-curator-chart-filter select {
      box-sizing: border-box; height: 24px; margin: 0; padding: 0 20px 0 6px; border-radius: 6px; vertical-align: middle;
      border: 1px solid var(--dsw-alias-border-l1, rgba(127,127,127,.3));
      background: var(--dsw-alias-bg-module-platform, transparent); color: var(--dsw-alias-label-primary, inherit);
      font: inherit; font-size: 11px; cursor: pointer;
    }
    .dsh-context-curator-chart-filter select:focus { outline: 2px solid var(--dsw-alias-state-business-primary, #5b5bd6); outline-offset: -1px; }  `;
  function installStyles() {
    if (document.querySelector("style[data-dsh-context-curator-policy]") !== null) return;
    const style = document.createElement("style");
    style.dataset.dshContextCuratorPolicy = "";
    style.textContent = styles;
    document.head.appendChild(style);
  }

  function valueOf(snapshot) {
    const value = snapshot.value ?? {};
    const exposure = Number(value.exposureThreshold);
    const capacity = Number(value.capacityTriggerPercent);
    return {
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
      React.createElement("div", { className: "dsh-context-curator-policy-thumb", style: { left: `${position}%` } }),
      stops.map((stop, index) => React.createElement("span", {
        key: stop,
        className: `dsh-context-curator-policy-stop${active === index ? " is-active" : ""}`,
        style: { left: `${(index / (stops.length - 1)) * 100}%` },
      })));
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

  function PluginUpdateSection({ update, updating, result, t, onUpdate, onRecheck }) {
    const children = [
      React.createElement("div", { className: "dsh-context-curator-update-head", key: "head" },
        React.createElement("span", { className: "dsh-context-curator-update-title" }, t("updateTitle")),
        update && update.installed
          ? React.createElement("span", { className: "dsh-context-curator-update-current" },
            t("updateCurrent", { version: update.installed }))
          : null),
    ];
    const checking = !update || update.status === "idle" || update.status === "checking";
    if (checking) {
      children.push(React.createElement("p", {
        key: "checking", className: "dsh-context-curator-update-note", role: "status",
      }, t("updateChecking")));
    } else if (update.status === "unavailable") {
      children.push(React.createElement("p", {
        key: "unavailable", className: "dsh-context-curator-update-note", role: "status",
      }, t("updateUnavailable")));
    } else if (update.status === "error") {
      children.push(React.createElement("p", {
        key: "error", className: "dsh-context-curator-update-note dsh-context-curator-update-error",
        role: "alert", title: update.message || undefined,
      }, t("updateCheckFailed")));
    } else if (update.blocked) {
      const blocked = update.blocked;
      const message = blocked.reason === "incompatible"
        ? t("updateBlockedIncompatible", {
          version: blocked.version ?? "",
          requirement: blocked.requirement || "?",
          runtime: blocked.runtimeVersion || "?",
        })
        : blocked.reason === "origin"
          ? t("updateBlockedOrigin", { version: blocked.version ?? "" })
          : t("updateBlockedGeneric");
      children.push(React.createElement("p", {
        key: "blocked", className: "dsh-context-curator-update-note", role: "status",
      }, message));
    } else if (update.latest === null) {
      children.push(React.createElement("p", {
        key: "latest", className: "dsh-context-curator-update-note", role: "status",
      }, t("updateLatest")));
    } else {
      children.push(React.createElement("p", {
        key: "available", className: "dsh-context-curator-update-note", role: "status",
      }, t("updateAvailable", { version: update.latest.version })));
      const finished = result && (result.kind === "success" || result.kind === "restart");
      if (!finished) {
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
      children.push(React.createElement("p", {
        key: "result",
        className: `dsh-context-curator-update-note ${success ? "dsh-context-curator-update-success" : "dsh-context-curator-update-error"}`,
        role: success ? "status" : "alert",
        title: result.message || undefined,
      }, t(resultKeys[result.kind] || "updateFailed", result.version === undefined ? {} : { version: result.version })));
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
    if (!checking && !updating) {
      children.push(React.createElement("button", {
        key: "recheck", type: "button", className: "dsh-context-curator-update-recheck", onClick: onRecheck,
      }, t("updateRecheck")));
    }
    return React.createElement("div", { className: "dsh-context-curator-update" }, children);
  }

  function PolicyControl(props) {
    const { policyForm, locked, t, updater } = props;
    const subscribe = React.useCallback(listener => policyForm.subscribe(listener), [policyForm]);
    const getSnapshot = React.useCallback(() => policyForm.getSnapshot(), [policyForm]);
    const snapshot = React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
    const savedValues = valueOf(snapshot);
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
      const width = Math.max(300, Math.min(390, window.innerWidth - 24));
      const left = Math.max(12, Math.min(rect.right - width, window.innerWidth - width - 12));
      const openUp = rect.top > 340;
      return openUp
        ? { left, width, bottom: Math.max(12, window.innerHeight - rect.top + 8) }
        : { left, width, top: Math.min(window.innerHeight - 120, rect.bottom + 8) };
    }, []);

    const saveValues = React.useCallback(async candidate => {
      if (!snapshot.writable) return;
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

    const close = React.useCallback((returnFocus = false) => {
      if (dirty) void saveValues(draftRef.current);
      setDirty(false);
      setOpen(false);
      setHelp("");
      setError("");
      if (returnFocus) requestAnimationFrame(() => triggerRef.current?.focus());
    }, [dirty, saveValues]);

    const openPanel = React.useCallback(() => {
      if (locked || snapshot.status !== "ready") return;
      const next = { exposure: String(savedValues.exposure), capacity: String(savedValues.capacity) };
      draftRef.current = next;
      setDraft(next);
      setDirty(false);
      setError("");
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
      const first = panelRef.current?.querySelector(".dsh-context-curator-policy-slider");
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
          maxHeight: "min(70vh, 540px)", overflowY: "auto", zIndex: 2147483000,
        },
      },
        React.createElement("div", { className: "dsh-context-curator-policy-head" },
          React.createElement("div", { className: "dsh-context-curator-policy-head-copy" },
            React.createElement("h2", { className: "dsh-context-curator-policy-title" }, t("title")),
            React.createElement("p", { className: "dsh-context-curator-policy-subtitle" }, t("subtitle"))),
          React.createElement("button", {
            type: "button", className: "dsh-context-curator-policy-close", "aria-label": t("close"),
            onClick: () => close(true),
          }, "×")),
        React.createElement("div", { className: "dsh-context-curator-policy-field" },
          React.createElement("div", { className: "dsh-context-curator-policy-label-row" },
            React.createElement("span", { className: "dsh-context-curator-policy-field-label" }, t("exposureLabel")),
            React.createElement("button", {
              type: "button",
              className: "dsh-context-curator-policy-help",
              "aria-label": `${t("exposureLabel")} ?`,
              "aria-expanded": help === "exposure",
              onClick: () => setHelp(current => current === "exposure" ? "" : "exposure"),
            }, "?")),
          help === "exposure" ? React.createElement("p", { className: "dsh-context-curator-policy-help-text" }, t("exposureHelp")) : null,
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
              "aria-label": `${t("capacityLabel")} ?`,
              "aria-expanded": help === "capacity",
              onClick: () => setHelp(current => current === "capacity" ? "" : "capacity"),
            }, "?")),
          help === "capacity" ? React.createElement("p", { className: "dsh-context-curator-policy-help-text" }, t("capacityHelp")) : null,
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
        React.createElement("label", { className: "dsh-context-curator-memory" },
          React.createElement("input", {
            type: "checkbox", checked: snapshot.value?.writeLongTermMemory !== false,
            disabled: !snapshot.writable || savingMemory,
            onChange: async event => {
              const value = event.target.checked;
              setSavingMemory(true);
              setError("");
              try {
                const accepted = await policyForm.mutate([{ op: "set", path: ["writeLongTermMemory"], value }]);
                if (!accepted) setError(t("saveFailed"));
              } catch {
                setError(t("saveFailed"));
              } finally {
                setSavingMemory(false);
              }
            },
          }), t("memoryLabel")),
        React.createElement("p", { className: "dsh-context-curator-policy-note" }, t("memoryNote")),
        !snapshot.writable
          ? React.createElement("p", { className: "dsh-context-curator-policy-note" }, t("readOnly"))
          : error ? React.createElement("p", { className: "dsh-context-curator-policy-error", role: "alert" }, error) : null,
        React.createElement(PluginUpdateSection, {
          update, updating, result: updateResult, t, onUpdate: startUpdate, onRecheck: recheck,
        })),
      document.body) : null;

    const updateAvailable = update.status === "ready" && update.updatable === true;
    const updateBadge = updateAvailable ? t("updateAvailableBadge", { version: update.latest.version }) : "";
    const triggerTitle = `${t("exposureLabel")}: ${savedValues.exposure} · ${t("capacityLabel")}: ${savedValues.capacity}%`
      + (updateBadge ? ` · ${updateBadge}` : "");

    return React.createElement(React.Fragment, null,
      React.createElement("button", {
        ref: triggerRef,
        type: "button",
        className: "dsh-context-curator-policy-trigger",
        title: triggerTitle,
        "aria-label": updateBadge ? `${t("triggerAria")} · ${updateBadge}` : t("triggerAria"),
        "aria-haspopup": "dialog",
        "aria-expanded": open,
        disabled: locked || snapshot.status !== "ready",
        onMouseDown: event => event.preventDefault(),
        onClick: openPanel,
      },
        React.createElement("span", { className: "dsh-context-curator-policy-badge", "aria-hidden": "true" }, "CC"),
        React.createElement("span", { className: "dsh-context-curator-policy-label" }, `${savedValues.exposure} / ${savedValues.capacity}%`),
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

  function formatEstimatedCost(value) {
    const amount = Number(value);
    if (!Number.isFinite(amount) || amount <= 0) return "≈ ¥0.0000";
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
    const [data, setData] = React.useState({ loading: true, error: "", samples: [], activities: [], estimatedCostCny: 0 });
    const [sampleWindow, setSampleWindow] = React.useState(50);
    const [, bumpLocalSamples] = React.useReducer(value => value + 1, 0);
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
          });
        } catch (error) {
          if (alive) setData(previous => ({ ...previous, loading: false, error: String(error?.message ?? error) }));
        }
      };
      void load();
      timer = setInterval(() => { void load(); }, 2000);
      return () => { alive = false; clearInterval(timer); };
    }, [sessionId]);

    const localSamples = localSampleHistory.get(sessionId) ?? [];
    const allSamples = [...data.samples, ...localSamples]
      .filter(sample => Number.isFinite(Number(sample.time_ms)))
      .sort((left, right) => Number(left.time_ms) - Number(right.time_ms));
    const samples = sampleWindow > 0 ? allSamples.slice(-sampleWindow) : allSamples;
    const latest = samples.at(-1)?.occupancy ?? 0;
    const peak = samples.length ? Math.max(...samples.map(sample => Number(sample.occupancy) || 0)) : 0;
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
      ? CHART_PAD + ((Number(time) - rangeStart) / (rangeEnd - rangeStart)) * (CHART_WIDTH - CHART_PAD * 2)
      : CHART_WIDTH / 2;
    const points = samples.map(sample => ({ x: xForTime(sample.time_ms), y: yFor(sample.occupancy) }));
    const line = points.map(point => `${point.x},${point.y}`).join(" ");
    const area = points.length > 1
      ? `M ${points[0].x} ${CHART_HEIGHT - CHART_PAD} L ${points.map(point => `${point.x} ${point.y}`).join(" L ")} L ${points.at(-1).x} ${CHART_HEIGHT - CHART_PAD} Z`
      : "";
    const last = points.at(-1);
    const activities = scopedEvents.slice(-60);
    const displayActivities = activities.slice().reverse();
    const eventMarkers = samples.length
      ? activities.map((activity, index) => ({
        activity,
        index,
        x: Math.max(CHART_PAD, Math.min(CHART_WIDTH - CHART_PAD, xForTime(activity.time_ms))),
      }))
      : [];
    const markerEvents = [...new Set(activities.map(activity => activity.event))];
    const xTicks = hasRange ? [rangeStart, (rangeStart + rangeEnd) / 2, rangeEnd] : [];
    const xTickAnchors = ["start", "middle", "end"];

    const chart = !samples.length
      ? React.createElement("div", { className: "dsh-context-curator-empty" }, data.loading ? t("loading") : t("chartEmpty"))
      : React.createElement(React.Fragment, null,
        React.createElement("svg", {
          className: "dsh-context-curator-chart", viewBox: `0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`,
          role: "img", "aria-label": t("chartTitle"),
        },
          CHART_GRID.map(value => React.createElement("g", { key: value },
            React.createElement("line", {
              x1: CHART_PAD, x2: CHART_WIDTH - CHART_PAD, y1: yFor(value / 100), y2: yFor(value / 100),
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
              React.createElement("circle", {
                cx: marker.x, cy: 22, r: 3.2,
                className: "dsh-context-curator-chart-event-dot",
              }));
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
      ? React.createElement("div", { className: "dsh-context-curator-empty dsh-context-curator-error" }, `${t("logsError")} ${data.error}`)
      : !displayActivities.length
        ? React.createElement("div", { className: "dsh-context-curator-empty" }, data.loading ? t("loading") : (samples.length ? t("logsEmptyRange") : t("logsEmpty")))
        : React.createElement("div", { className: "dsh-context-curator-log-list" },
          displayActivities.map((activity, index) => {
            const detail = activityDetail(activity);
            return React.createElement("div", { className: "dsh-context-curator-log-row", key: `${activity.time_ms}-${activity.event}-${index}` },
              React.createElement("div", { className: "dsh-context-curator-log-time" }, formatClock(activity.time_ms)),
              React.createElement("div", null,
                React.createElement("div", { className: "dsh-context-curator-log-event" }, activityLabel(activity.event, t)),
                detail ? React.createElement("div", { className: "dsh-context-curator-log-detail" }, detail) : null));
          }));
    const logHint = !data.loading && !data.error
      ? React.createElement("p", { className: "dsh-context-curator-log-hint" }, t("logsHint"))
      : null;
    return React.createElement("div", { className: "dsh-context-curator-view" },
      React.createElement("div", { className: "dsh-context-curator-view-head" },
        React.createElement("div", null,
          React.createElement("h2", { className: "dsh-context-curator-view-title" }, t("viewLabel")),
          React.createElement("p", { className: "dsh-context-curator-view-subtitle" }, t("viewSubtitle")))),
      React.createElement("section", { className: "dsh-context-curator-card" },
        React.createElement("div", { className: "dsh-context-curator-card-head" },
          React.createElement("h3", { className: "dsh-context-curator-section-title" }, t("chartTitle")),
          React.createElement("div", { className: "dsh-context-curator-chart-meta" },
            samples.length ? React.createElement(React.Fragment, null,
              React.createElement("span", null, t("chartLatest"), " ", React.createElement("strong", null, asPercentRatio(latest))),
              React.createElement("span", null, t("chartPeak"), " ", React.createElement("strong", null, asPercentRatio(peak)))) : null,
            React.createElement("label", { className: "dsh-context-curator-chart-filter" },
              t("chartFilter"),
              React.createElement("select", {
                value: String(sampleWindow),
                onChange: event => setSampleWindow(Number(event.target.value)),
              }, [20, 50, 100, 0].map(value => React.createElement("option", { key: String(value), value: String(value) },
                value === 0 ? t("chartAll") : String(value))))))),
        chart),
      React.createElement("section", { className: "dsh-context-curator-card" },
        React.createElement("div", { className: "dsh-context-curator-card-head" },
          React.createElement("h3", { className: "dsh-context-curator-section-title" }, t("logsTitle")),
          React.createElement("div", { className: "dsh-context-curator-chart-meta" },
            React.createElement("span", null, t("estimatedCost"), " ",
              React.createElement("strong", null, formatEstimatedCost(data.estimatedCostCny))))),
        logBody,
        logHint));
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
