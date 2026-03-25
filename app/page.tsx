import demoConfig from "@/prompts/feishu.json";
import { getLatestBatchSummary, listRuns, listRunsByBatchId } from "@/lib/db";
import { resolveActiveProvider } from "@/lib/providers";

import { RunButton } from "./run-button";

export const dynamic = "force-dynamic";

function getSummary(runs: ReturnType<typeof listRuns>) {
  if (runs.length === 0) {
    return {
      mentionRate: "0%",
      firstMentionRate: "0%",
      promptsTracked: demoConfig.prompts.length.toString()
    };
  }

  const mentionedCount = runs.filter((run) => run.trackedBrandMentioned).length;
  const firstMentionCount = runs.filter(
    (run) => run.firstMention === demoConfig.trackedBrand
  ).length;

  return {
    mentionRate: `${Math.round((mentionedCount / runs.length) * 100)}%`,
    firstMentionRate: `${Math.round((firstMentionCount / runs.length) * 100)}%`,
    promptsTracked: demoConfig.prompts.length.toString()
  };
}

export default function HomePage() {
  const runs = listRuns();
  const latestBatch = getLatestBatchSummary();
  const latestBatchRuns = latestBatch ? listRunsByBatchId(latestBatch.batchId) : [];
  const summary = getSummary(runs);
  const activeProvider = resolveActiveProvider(process.env);

  return (
    <main className="shell">
      <section className="hero">
        <div className="card">
          <p className="eyebrow">Chinese AI Visibility Demo</p>
          <h1 className="title">先把 API 主线跑通，再把 UI provider 当增强层。</h1>
          <p className="subtitle">
            这是一个面向中国 AI 场景的最小 demo 骨架。当前默认 provider 是
            `通义 API`，豆包网页 runner 被保留为 experimental UI provider。
            只追踪一个品牌 `飞书`，只保留手动 Run、单页面结果表和最小分析逻辑。
          </p>
          <div className="stats">
            <div className="stat">
              <strong>{summary.mentionRate}</strong>
              <span>品牌提及率</span>
            </div>
            <div className="stat">
              <strong>{summary.firstMentionRate}</strong>
              <span>首提率</span>
            </div>
            <div className="stat">
              <strong>{summary.promptsTracked}</strong>
              <span>预置中文 prompts</span>
            </div>
          </div>
        </div>
        <div className="card run-panel">
          <div>
            <p className="eyebrow">Scope</p>
            <p className="hint">
              当前项目已经切成 `providers/api/*` 和 `providers/ui/*` 双轨结构。
              默认走 `{activeProvider.label}`，后续再接 Kimi API，并继续保留豆包 Web
              作为实验性的 UI provider。
            </p>
          </div>
          <RunButton />
        </div>
      </section>

      {latestBatch ? (
        <section className="section">
          <div className="section-header">
            <h2>Latest Batch</h2>
            <span className="pill">{latestBatch.batchId}</span>
          </div>
          <div className="card">
            <div className="stats">
              <div className="stat">
                <strong>{latestBatch.savedRuns}</strong>
                <span>成功 prompts</span>
              </div>
              <div className="stat">
                <strong>{latestBatch.failedRuns}</strong>
                <span>失败 prompts</span>
              </div>
              <div className="stat">
                <strong>{latestBatch.totalRuns}</strong>
                <span>总 prompts</span>
              </div>
            </div>
            <p className="hint" style={{ marginTop: 18 }}>
              Provider: {latestBatch.providerId} ({latestBatch.providerKind}) ·
              Created: {latestBatch.createdAt}
            </p>
            {latestBatch.failures.length > 0 ? (
              <div style={{ marginTop: 18 }}>
                <p className="eyebrow">Failures</p>
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Prompt</th>
                        <th>Error</th>
                      </tr>
                    </thead>
                    <tbody>
                      {latestBatch.failures.map((failure) => (
                        <tr key={`${latestBatch.batchId}-${failure.prompt}`}>
                          <td>{failure.prompt}</td>
                          <td className="response">{failure.message}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}
            <div style={{ marginTop: 18 }}>
              <p className="eyebrow">Prompt Results</p>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Prompt</th>
                      <th>Status</th>
                      <th>首提</th>
                      <th>时间</th>
                    </tr>
                  </thead>
                  <tbody>
                    {demoConfig.prompts.map((prompt) => {
                      const run = latestBatchRuns.find((item) => item.prompt === prompt);
                      const failure = latestBatch.failures.find(
                        (item) => item.prompt === prompt
                      );

                      return (
                        <tr key={`${latestBatch.batchId}-${prompt}`}>
                          <td>{prompt}</td>
                          <td>
                            {run ? (
                              <span className="pill success">success</span>
                            ) : failure ? (
                              <span className="pill">failed</span>
                            ) : (
                              <span className="pill">missing</span>
                            )}
                          </td>
                          <td>{run?.firstMention ?? "-"}</td>
                          <td className="mono">{run?.createdAt ?? "-"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <section className="section">
        <div className="section-header">
          <h2>Recent Runs</h2>
          <span className="pill">
            Default: {activeProvider.label}
            {activeProvider.experimental ? " experimental" : ""}
          </span>
        </div>
        <div className="table-wrap">
          {runs.length === 0 ? (
            <div className="empty">
              还没有运行记录。点击右上角按钮后，这里会显示当前 provider
              返回结果和品牌分析。
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Provider</th>
                  <th>Mode</th>
                  <th>Prompt</th>
                  <th>提到飞书</th>
                  <th>首提</th>
                  <th>识别到的品牌</th>
                  <th>运行时间</th>
                  <th>回答片段</th>
                </tr>
              </thead>
              <tbody>
                {runs.map((run) => (
                  <tr key={run.id}>
                    <td className="mono">
                      {run.providerId}
                      <div className="hint">{run.platform}</div>
                    </td>
                    <td>
                      <span className="pill">{run.executionMode}</span>
                    </td>
                    <td>{run.prompt}</td>
                    <td>
                      <span
                        className={`pill ${run.trackedBrandMentioned ? "success" : ""}`}
                      >
                        {run.trackedBrandMentioned ? "是" : "否"}
                      </span>
                    </td>
                    <td>{run.firstMention ?? "-"}</td>
                    <td className="mono">
                      {run.detectedBrands.length > 0
                        ? run.detectedBrands.join(", ")
                        : "-"}
                    </td>
                    <td className="mono">{run.createdAt}</td>
                    <td className="response">{run.responseText}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </main>
  );
}
