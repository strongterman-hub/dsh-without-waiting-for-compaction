# DSH Without Waiting for Compaction — Context Curator

**不再等待压缩。** 上下文管家（T）在后台审查当前会话，把不再需要的完整步骤或整段旧对话移出后续模型输入。原文保留在 DSH 日志中，需要时可主动查回。

**在同一个会话里连续做完 89 道题，通过率已接近每题新开窗口的水平。** 在 Terminal-Bench 2.1 上，DSH + T 通过了 **79/89（88.76%）**，比原生 DSH 的 74/89（83.15%）多通过 5 题。[DeepSeek 官方 DSH Minimal 成绩](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash#performance-across-agent-scaffolds-deepswe-v11-and-terminal-bench-21-max-reasoning-effort)为 **90.6%**，与 DSH + T 相差 **1.84 个百分点**。

## 按需写入长期记忆

在 DSH 输入框旁打开 **CC → 写入长期记忆**，也可以在插件配置中设置 `writeLongTermMemory: false`。默认开启，改动从下一次审查生效。

长期记忆索引写在当前会话的工作区内，默认目录是 `.context-curator/`。可以通过 `memoryDirectory` 改成相对工作区的目录，或使用绝对路径。DSH 主目录继续保存审查检查点、调度状态等运行数据。升级后加载旧会话时，已有索引会从原来的全局目录复制到工作区。

关闭后，T 仍会判断当前目标、保留关键证据并卸载无关步骤。审查请求会省去已有记忆标签，模型也无需生成主题、经历和原文关联。需要回看时，可以用 `context_history` 搜索原文和已有记忆。

用 `o200k_base` 对 54 份历史审查回复做离线估算，去掉记忆字段后，结构化回复平均减少约 **604 个 token**，占原回复 JSON 的 **52.2%**。独立快照的审查指令另减少 **247 个输入 token**。

## How it works

Each review starts in a separate DSH session. T reads a snapshot of the foreground conversation, identifies the current goal and groups completed steps by subgoal and approach. A step includes a reply and all its tool calls and outputs.

- T can offload an earlier exchange or a completed step, including a step from a closed group in the current exchange. It keeps the current instruction, goal evidence, newest complete step and final group.
- The plugin checks original records and tool pairs before applying each edit. When memory writes are on, it also verifies index coverage. It preserves messages that arrived during review. No summary, reminder or retrieval reference is inserted into the model input.
- The main agent can use `context_history` to search the original records and indexed experiences. Native DSH compaction remains available if a review leaves the input above the threshold.

The [Windows gateway for Codex](https://github.com/strongterman-hub/codex-without-waiting-for-compaction) uses the same review protocol.

## Install from the DSH plugin market

Add this index in the plugin market's custom plugin indexes:

```text
https://raw.githubusercontent.com/strongterman-hub/dsh-without-waiting-for-compaction/main/marketplace.json
```

Then install **DSH Without Waiting for Compaction** and reload or restart DSH if requested. The market entry pins an exact Git commit.

Requirements: DSH `0.3.0-rc.2` and Node.js 24 or newer. DSH `0.2.2-rc.5` users should use plugin 0.2.1.

## Controls and activity

The composer shows a compact `CC` control with the current policy, for example `7.2 / 30%`, or **Paused** while the master switch is off:

- **Enable Context Curator** is on by default. Turn it off to stop starting new background reviews and applying offloads. A review already in progress may finish, and an offload it staged can apply after you re-enable the switch. The policy panel, activity view and `context_history` remain available; settings below stay editable and take effect when enabled again.
- **Interaction accumulation trigger**: defaults to `7.2`, with stops at `4.8`, `7.2` and `9.6`.
- **Capacity trigger**: defaults to `30%`, with stops at `20%`, `30%` and `50%`.
- **Write long-term memory** is on by default. Turn it off to skip memory generation starting with the next review. T still checks the original journal and offloads complete steps. Custom profiles use an independent snapshot for reviews while writes are off.
- **One-click update** at the bottom of the CC policy panel checks the published marketplace index for the newest stable version that is newer than the installed copy, accepts the running DSH version, and pins the same Git repository and package directory. It uses DSH's plugin manager to replace a profile copy installed from a pinned Git commit. Local links and branch installs show an unsupported notice instead. A small dot on CC marks an available update, and the update section has a refresh control.

Changes, including the master switch, are saved automatically. The **Context Curator** tab shows overview metrics, an occupancy trend, and curator activity. The trend's **Samples** control chooses 20, 50, 100, or all retained samples; the peak metric and the activity list are not limited by it. Diagnostic samples reset when the DSH host restarts.

### Upgrading to 0.6.1

Version 0.6.1 removes the CC policy subtitle and the explanatory note under the **Enable Context Curator** master switch. The switch behavior is unchanged. No configuration changes are required.

### Upgrading to 0.6.0

Version 0.6.0 adds the master **Enable Context Curator** switch to the CC policy panel. Turn it off to pause new background reviews and stop applying offloads; a review in progress may finish and can leave an offload that applies after you re-enable the switch. Settings remain editable while paused. Existing installations remain enabled, settings are preserved, and the previous static `enabled` setting is now live.

### Upgrading to 0.5.0

Version 0.5.0 refreshes the CC policy panel and the Context Curator view. It uses the host's menu surface and theme tokens, adds session overview cards, a **Samples** control for the trend, shape-coded activity markers, and clearer focus, switch, and help semantics. The panel's injected styles now refresh after a plugin update instead of keeping the old stylesheet. No configuration changes are required.

### Upgrading to 0.4.0

Version 0.4.0 adds the one-click update entry to the CC policy panel and a dot on CC when the GitHub marketplace index lists a newer stable version. The panel checks `marketplace.json` on the main branch and updates through the DSH plugin manager with the marketplace entry's pinned Git commit. Only profile copies installed from a pinned Git commit can update in place; a local `link:` or branch install is refused and the panel explains why.

Earlier plugin versions do not contain this control. Users on 0.3.0 or older need to install 0.4.0 once from the plugin market before later releases can update with one click.

### Upgrading to 0.3.0

Version 0.3.0 writes long-term memory indexes inside the session workspace, under `.context-curator/` by default. Existing indexes in the global state directory are copied into the workspace when loaded. Set `memoryDirectory` to a relative or absolute path if the workspace is not writable or memory should live elsewhere. Review checkpoints and scheduling state remain in the DSH state directory.

### Upgrading to 0.2.2

Version 0.2.2 updates the plugin's declared DSH compatibility to DSH `0.3.0-rc.2`. It keeps the 0.2.1 snapshot-review and long-term memory settings; install 0.2.2 and restart DSH. Users still on DSH `0.2.2-rc.5` should remain on plugin 0.2.1.

### Upgrading to 0.2.1

Refresh the market index, install version 0.2.1 and restart DSH. The bundle enables `snapshotReview` and `stageReadyAtIdle`. If you maintain your own profile patch, use the [bundled settings](cordis.patch.yml). When upgrading from 0.1, the plugin carries forward committed index entries, the goal and the review schedule. It keeps the old checkpoint separate and discards outstanding edit proposals from the old protocol.

## Terminal-Bench 2.1

**DSH + T passed 79 of 89 tasks in one continuous session (88.76%), within 1.84 percentage points of [DeepSeek’s official DSH Minimal result of 90.6%](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash#performance-across-agent-scaffolds-deepswe-v11-and-terminal-bench-21-max-reasoning-effort).**

Both runs used DSH `0.2.2-rc.5` with the `sdk-minimal` profile, [DeepSeek-V4.1-Flash-1017](https://api-docs.deepseek.com/quick_start/pricing/) at `max` and native compaction enabled. Each run used the same [89 tasks](https://www.tbench.ai/news/terminal-bench-2-1) in the same order, with a fresh container for each task and one continuous conversation. The T run used `snapshot-v1` with long-term memory writes enabled, a 30% initial watermark and 7.2 cumulative exposure.

| Metric | DSH | DSH + T |
| --- | ---: | ---: |
| Tasks passed | 74/89 (83.15%) | **79/89 (88.76%)** |
| Native compactions | 6 | **0** |
| Median first input per task | 437,043 tokens | 116,704 tokens |
| Median peak input per task | 479,129 tokens | **181,294 tokens** |
| Total foreground time | 9 h 41 min 20 s | 10 h 09 min 13 s |
| Total input and output tokens | 837.77 million | 379.65 million |
| Estimated API cost | CNY 31.91 | CNY 35.15 |

T lowered peak input on **86 of 89 tasks**. The median fell by **62.16%**. Background reviews cost CNY 8.06, more than the CNY 4.81 saved on foreground requests. Total tokens fell by 54.68% while estimated cost rose by 10.16%.

![Peak foreground input as a share of the 1,048,576-token window. Triangles mark DSH compactions at tasks 17, 32, 45, 56, 72 and 78.](docs/terminal-bench-2-1-context-occupancy.png)

Seven tasks passed only with T and two only with DSH, a net gain of five (+5.62 percentage points).

[Per-task results (CSV)](docs/terminal-bench-2-1.csv) · [Protocol, scoring and cost calculation](docs/benchmark.md)

## Data and permissions

The snapshot reviewer has access to `context_history` only. It can read conversation and tool records, including material previously returned by tools. It sends review requests to the configured DSH model provider. These requests incur additional usage. The reviewer cannot run shell commands or change project files.

Long-term memory index snapshots are written into the session workspace (`.context-curator/` by default), so they are project data and should be handled like other files in that workspace. The reviewer itself still cannot change project files.

The update check reads the public `marketplace.json` from this repository on GitHub. Choosing **Update** asks the DSH plugin manager to fetch and install that version from GitHub.

## Verify

Use Node.js 24 or newer. From a source checkout, run `npm install` and `npm test` for offline tests. The plugin uses the DSH CLI's request marker even when the plugin and host resolve separate copies of the SDK. For embedded hosts, share the host's `@deepseek-ai/dsh-llm` peer dependency.

## License

MIT. See [LICENSE](LICENSE).
