# DSH Without Waiting for Compaction — Context Curator / 上下文管家

**Proactively curate context before compaction. 不再等待压缩。**

The package and repository are named `dsh-without-waiting-for-compaction`, matching the Codex edition. The composer control, settings, and conversation tab remain branded **Context Curator / 上下文管家**.

DSH Without Waiting for Compaction (Context Curator / 上下文管家) is a DeepSeek Harness (DSH) plugin that reviews a continuing session's working context in the background and removes eligible older exchanges from later model input. The complete conversation stays in the DSH journal and remains searchable through `context_history`; offloading only changes what the foreground model sees.

- Trigger reviews at configurable context-capacity watermarks or after enough cumulative context exposure.
- Adjust trigger policy from the composer, immediately beside the model selector.
- Inspect context occupancy, review activity, and estimated Curator cost in the **Context Curator** conversation tab.
- Coordinate with DSH native compaction when context pressure is reached.
- Keep protected spans, active task evidence, and incomplete tool-call pairs in view.
- Remove offloaded exchanges without inserting summaries, reminders, or experience references into the main Agent's input.

## Why Context Curator?

Long agent sessions often postpone cleanup until native compaction becomes unavoidable. Context Curator reviews earlier exchanges while the foreground Agent keeps working. An adopted offload is applied at a native request boundary only after the proposed edit still matches the current task, visible view, and source bindings.

The plugin records the removal as an empty native replacement event for journal replay. The DeepSeek adapter omits that empty event from model requests, so no retrieval reference or synthetic summary is left in the foreground context. Original messages, tool records, and indexed experiences remain available through `context_history`.

The Codex desktop implementation of the same idea is available at [codex-without-waiting-for-compaction](https://github.com/strongterman-hub/codex-without-waiting-for-compaction).

## Install from the DSH plugin market

DSH 0.2.2-rc.5 uses user-configured plugin indexes. Add this index in **Plugins → Discover → Custom plugin indexes**:

```text
https://raw.githubusercontent.com/strongterman-hub/dsh-without-waiting-for-compaction/main/marketplace.json
```

Then install **DSH Without Waiting for Compaction**. Its composer control, settings, and conversation tab remain branded **Context Curator / 上下文管家**. The market entry pins an exact Git commit, so the installed code cannot change silently.

The plugin requires DSH `0.2.2-rc.5` and Node.js 24 or newer. DSH may ask you to reload or restart the profile after installation. The bundle patch adds one host entry:

```yaml
- insert:
    - id: context-curator
      name: dsh-without-waiting-for-compaction
      config:
        enabled: true
        continuousReview: true
        candidateReview: true
        unifiedReview: true
        directOffload: true
        stageReadyAtIdle: true
```

## How it works

1. DSH measures the exact prospective foreground request using its native token meter and compaction policy.
2. The plugin admits a review at an armed capacity watermark, accumulated-exposure threshold, or native-pressure opportunity.
3. A read-only Curator session receives the bound working view and its indexed dialogue. It returns structured goal/index updates and an offload decision.
4. The host revalidates source coverage, protected material, task dependencies, and complete native spans against the live view.
5. At an eligible request boundary, accepted exchanges are replaced with empty native replacement nodes. The foreground Agent can still retrieve the originals through `context_history`.

## Trigger policy

The composer shows a compact `CC` control with the current policy, for example `7.2 / 30%`. The panel has two independent controls:

- **Interaction accumulation trigger**: defaults to `7.2`, with stops at `4.8`, `7.2`, and `9.6`, plus any custom positive value.
- **Capacity trigger**: defaults to `30%`, with stops at `20%`, `30%`, and `50%`, plus an integer from 1 to 99.

Changes are saved automatically and applied to existing scheduler state without remounting the plugin. Both values also appear in DSH's generic settings form.

## Context Curator view

The **Context Curator** tab beside Trajectory contains:

- an occupancy chart with Recent 20/50/100/All sample filters;
- a simplified activity list for triggers, completions, adopted or skipped offloads, and terminal failures;
- an estimated cumulative model cost for Curator activity.

The view reads the current session's in-memory samples and recent activity from the plugin's authenticated host route. Measurements and activity are local to the running DSH process.

## Terminal-Bench 2.1

This historical experiment is shared with the Codex implementation and describes the earlier T runtime used inside DSH. Each arm kept one continuous DSH `0.2.2-rc.5` session across the same ordered sequence of 89 [Terminal-Bench 2.1](https://www.tbench.ai/news/terminal-bench-2-1) tasks. Both arms used **DeepSeek-V4.1-Flash-1017** at max reasoning through the official `deepseek-flash` API. The treatment used an exposure threshold of `7.2`.

| Metric | DSH | DSH + T |
| --- | ---: | ---: |
| Tasks passed | 74/89 (83.1%) | 77/89 (86.5%) |
| **Native DSH compaction events** | **8** | **0** |
| Median peak foreground input per task | 509,540 tokens | 194,456 tokens |
| Total foreground input, including cached input | 1,005,784,670 tokens | 431,205,545 tokens |
| **Final settled model cost for the full run** | **CNY 82.83** | **CNY 71.64** |

Six tasks passed only with T and three passed only without it. The current release implements the revised offload path that leaves no foreground retrieval reference; the archived paired results above describe the earlier runtime.

## Security and scope

Context Curator can read task files, dialogue, tool records, and indexed experiences. It may use a read-only Bubblewrap shell when the runtime can provide isolated filesystem, PID, and network namespaces; otherwise it uses only the native read and history tools. The Curator session cannot edit files.

The host validates every proposed view edit against source bindings before adoption. The plugin runs in the DSH Host process and stores scheduler/index state under the DSH home directory with owner-only permissions.

## Development

The plugin has no build step. Run the offline test suite from the evaluation workspace:

```bash
npm test
```

The package format, bundle patch, client module, manifest version, DSH engine range, and public publish configuration are declared in `package.json` and `cordis.patch.yml`.

## License

MIT. See [LICENSE](LICENSE).