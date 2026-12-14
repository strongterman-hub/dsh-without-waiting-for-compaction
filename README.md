# DSH Without Waiting for Compaction — Context Curator

**不再等待压缩。** 上下文管家（T）在后台审查当前会话，把不再需要的完整步骤或整段旧对话移出后续模型输入。原文保留在 DSH 日志中，需要时可主动查回。

**一个会话连续做完 89 道题，通过率接近每题新开窗口的公开成绩。** 在 Terminal-Bench 2.1 上，DSH + T 通过了 **79/89（88.76%）**，连续运行的原生 DSH 通过了 74/89（83.15%）。[DeepSeek 官方公布的 DSH Minimal 成绩](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash#performance-across-agent-scaffolds-deepswe-v11-and-terminal-bench-21-max-reasoning-effort)为 **90.6%**，相差约 **1.84 个百分点**。两次评测的模型版本和采样方式不同，分数接近还不能证明两种做法等效。

## How it works

Each review starts in a separate DSH session. T reads a snapshot of the foreground conversation, identifies the current goal and groups completed steps by subgoal and approach. A step includes a reply and all its tool calls and outputs.

- T can offload an earlier exchange or a completed step, including a step from a closed group in the current exchange. It keeps the current instruction, goal evidence, newest complete step and final group.
- The plugin checks the original records, tool pairs and index coverage before applying each edit. It preserves messages that arrived during review. No summary, reminder or retrieval reference is inserted into the model input.
- The main agent can use `context_history` to search indexed experiences and read the original records. Native DSH compaction remains available if a review leaves the input above the threshold.

The [Windows gateway for Codex](https://github.com/strongterman-hub/codex-without-waiting-for-compaction) uses the same review protocol.

## Install from the DSH plugin market

DSH 0.2.2-rc.5 uses user-configured plugin indexes. Add this index in **Plugins → Discover → Custom plugin indexes**:

```text
https://raw.githubusercontent.com/strongterman-hub/dsh-without-waiting-for-compaction/main/marketplace.json
```

Then install **DSH Without Waiting for Compaction** and reload or restart DSH if requested. The market entry pins an exact Git commit.

Requirements: DSH `0.2.2-rc.5` and Node.js 24 or newer.

## Controls and activity

The composer shows a compact `CC` control with the current policy, for example `7.2 / 30%`:

- **Interaction accumulation trigger**: defaults to `7.2`, with stops at `4.8`, `7.2` and `9.6`.
- **Capacity trigger**: defaults to `30%`, with stops at `20%`, `30%` and `50%`.

Changes are saved automatically. The **Context Curator** tab shows occupancy and review events over the same time range. Choose Recent 20, 50, 100 or All retained. Diagnostic samples reset when the DSH host restarts.

### Upgrading from 0.1

Refresh the market index, install version 0.2.0 and restart DSH. The bundle enables `snapshotReview` and `stageReadyAtIdle`. If you maintain your own profile patch, use the [bundled settings](cordis.patch.yml). On first use the plugin carries forward committed index entries, the goal and the review schedule. It keeps the old checkpoint separate and discards outstanding edit proposals from the old protocol.

## Terminal-Bench 2.1

**One continuous DSH session came within 1.84 percentage points of DeepSeek’s published per-task result.** The [official model card](https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash#performance-across-agent-scaffolds-deepswe-v11-and-terminal-bench-21-max-reasoning-effort) reports **90.6% Pass@1** for the original DeepSeek-V4.1-Flash with DSH Minimal, max reasoning and three samples per task. Our runs used [DeepSeek-V4.1-Flash-1017 via `deepseek-flash`](https://api-docs.deepseek.com/quick_start/pricing/) at `max`. We did not run a matched fresh session for each task, so the similar scores do not establish equivalence.

We ran all 89 [Terminal-Bench 2.1](https://www.tbench.ai/news/terminal-bench-2-1) tasks in the same order twice, once per condition. Each task had its own container. The foreground agent kept the conversation across tasks. Both runs used DSH `0.2.2-rc.5` with the `sdk-minimal` profile and native compaction enabled. The T run used `snapshot-v1` with a 30% initial watermark and 7.2 cumulative exposure.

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

Seven tasks passed only with T and two only with DSH, a net gain of five (+5.62 percentage points). With one continuous run per condition, earlier tasks can influence later ones. The paired difference was not statistically significant in an exploratory two-sided exact McNemar test (p = 0.180).

[Per-task results (CSV)](docs/terminal-bench-2-1.csv) · [Protocol, scoring and cost calculation](docs/benchmark.md)

## Data and permissions

The snapshot reviewer has access to `context_history` only. It can read conversation and tool records, including material previously returned by tools. It sends review requests to the configured DSH model provider. These requests incur additional usage. The reviewer cannot run shell commands or change project files.

## Verify

Use Node.js 24 or newer. From a source checkout, run `npm install` and `npm test` for offline tests. The plugin uses the DSH CLI's request marker even when the plugin and host resolve separate copies of the SDK. For embedded hosts, share the host's `@deepseek-ai/dsh-llm` peer dependency.

## License

MIT. See [LICENSE](LICENSE).
