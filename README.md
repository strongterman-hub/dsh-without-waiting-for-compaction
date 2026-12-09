# DSH Without Waiting for Compaction — Context Curator

**不再等待压缩。** Context Curator（上下文管家）会在 DSH 长会话中提前审查旧上下文，并在合适时把完整的历史交互移出后续模型请求。

It runs inside DeepSeek Harness (DSH) and leaves the complete conversation in the DSH journal. Offloading changes only what the foreground model sees; original messages, tool records and indexed experiences stay searchable through `context_history`.

- Trigger reviews at configurable context-capacity watermarks or after enough cumulative context exposure.
- Adjust the trigger policy from the composer, immediately beside the model selector.
- Inspect context occupancy, review activity and estimated Curator cost in the **Context Curator** tab.
- Coordinate with DSH native compaction when context pressure is reached.
- Remove offloaded exchanges without inserting summaries, reminders or experience references into the main Agent input.

The Codex desktop implementation of the same idea is available at [codex-without-waiting-for-compaction](https://github.com/strongterman-hub/codex-without-waiting-for-compaction).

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

Changes are saved automatically. The **Context Curator** tab shows an occupancy chart with Recent 20/50/100/All filters, recent review and offload activity, and an estimated cumulative model cost.

## Terminal-Bench 2.1

This historical experiment is shared with the Codex implementation and describes the earlier T runtime used inside DSH. Each arm kept one continuous DSH `0.2.2-rc.5` session across the same ordered sequence of 89 [Terminal-Bench 2.1](https://www.tbench.ai/news/terminal-bench-2-1) tasks. Both arms used **DeepSeek-V4.1-Flash-1017** at max reasoning through the official `deepseek-flash` API. The treatment used an exposure threshold of `7.2`.

| Metric | DSH | DSH + T |
| --- | ---: | ---: |
| Tasks passed | 74/89 (83.1%) | 77/89 (86.5%) |
| **Native DSH compaction events** | **8** | **0** |
| Median peak foreground input per task | 509,540 tokens | 194,456 tokens |
| Total foreground input, including cached input | 1,005,784,670 tokens | 431,205,545 tokens |
| **Final settled model cost for the full run** | **CNY 82.83** | **CNY 71.64** |

![Peak context occupancy across 89 matched tasks. Median occupancy was 48.6% with DSH and 18.5% with DSH + T. Circles mark the eight tasks with native DSH compaction.](docs/terminal-bench-2-1-context-occupancy.png)

Six tasks passed only with T and three passed only without it. The current release uses the revised offload path that leaves no foreground retrieval reference; the archived results above describe the earlier runtime.

## Scope and safety

Context Curator can read task files, dialogue, tool records and indexed experiences. It may use a read-only Bubblewrap shell when the runtime can provide isolated filesystem, PID and network namespaces; otherwise it uses only the native read and history tools. The Curator session cannot edit files.

The host validates every proposed view edit against source bindings before adoption. Scheduler and index state are stored under the DSH home directory with owner-only permissions.

## Verify

Run the offline test suite from the evaluation workspace:

```bash
npm test
```

## License

MIT. See [LICENSE](LICENSE).
