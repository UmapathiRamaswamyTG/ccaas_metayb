import { useState } from "react";
import { Alert } from "@mui/material";
import VideoCallOutlined from "@mui/icons-material/VideoCallOutlined";
import AutoAwesomeOutlined from "@mui/icons-material/AutoAwesomeOutlined";
import QuestionAnswerOutlined from "@mui/icons-material/QuestionAnswerOutlined";
import TimerOutlined from "@mui/icons-material/TimerOutlined";
import HelpOutlineRounded from "@mui/icons-material/HelpOutlineRounded";

import StatCard from "../../components/dashboard/StatCard";
import CallsChart from "../../components/charts/CallsChart";
import BarList from "../../components/charts/BarList";
import ChartSkeleton from "../../components/charts/ChartSkeleton";
import {
  bucketCalls,
  countBy,
  formatDuration,
  formatPercent,
  handedOver,
  rangeStart,
  summarizeCalls,
  timeAgo,
  useNow,
} from "../../components/charts/callStats";
import type { CallRange } from "../../components/charts/callStats";
import { useGetLiveSessionsQuery } from "../../store/api/liveApi";
import type { LiveSessionStatus } from "../../store/api/liveApi";
import { useGetAnalyticsSummaryQuery } from "../../store/api/analyticsApi";

const SESSION_STATUSES: LiveSessionStatus[] = ["active", "human_requested", "human_joined", "ended"];
const RANGES: { id: CallRange; label: string }[] = [
  { id: "24h", label: "24 hours" },
  { id: "7d", label: "7 days" },
  { id: "30d", label: "30 days" },
];
const CATEGORY_LABELS: Record<string, string> = {
  general: "General questions",
  escalation: "Asked for a person",
  definition: "What is…",
  how_to: "How do I…",
  pricing: "Pricing",
  comparison: "Comparisons",
  troubleshooting: "Troubleshooting",
};

export default function Analytics() {
  const [range, setRange] = useState<CallRange>("24h");
  const now = useNow();
  // Rounded to the minute so the analytics query isn't refetched every render.
  const from = new Date(Math.floor(rangeStart(range, now) / 60_000) * 60_000).toISOString();

  const { data: sessions, isLoading, isError } = useGetLiveSessionsQuery(SESSION_STATUSES, { pollingInterval: 20000 });
  const { data: questions, isError: questionsError } = useGetAnalyticsSummaryQuery({ from }, { pollingInterval: 30000 });

  const since = rangeStart(range, now);
  const inRange = (sessions ?? []).filter((s) => s.startedAt && new Date(s.startedAt).getTime() >= since);
  const calls = summarizeCalls(inRange);
  const byProduct = countBy(inRange, (s) => s.productName);
  const byDepartment = countBy(inRange.filter(handedOver), (s) => s.departmentName ?? "Any team");
  const topics = (questions?.byCategory ?? []).map((c) => ({
    label: CATEGORY_LABELS[c.category] ?? c.category.replaceAll("_", " "),
    value: c.count,
    note: c.unanswered ? `${c.unanswered} not answered` : "All answered",
  }));
  const aiPct = calls.aiShare == null ? 0 : Math.round(calls.aiShare * 100);

  return (
    <>
      <div className="md-heading md-heading-row">
        <div>
          <div className="md-eyebrow">INSIGHTS</div>
          <h1>Analytics</h1>
          <p>How your live demos are going, and what visitors ask MetaMate.</p>
        </div>
        <div className="md-segmented" role="group" aria-label="Time range">
          {RANGES.map((r) => (
            <button key={r.id} type="button" className={range === r.id ? "md-seg-on" : ""} onClick={() => setRange(r.id)}>
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {((isError && !sessions) || (questionsError && !questions)) && (
        <Alert severity="error" sx={{ mb: 2 }}>
          Some analytics could not be loaded. Please refresh to retry.
        </Alert>
      )}

      <div className="md-stats">
        <StatCard title="Live demos" value={sessions ? calls.total : undefined} icon={<VideoCallOutlined />} description="Started in this period" color="#5CC8FF" />
        <StatCard
          title="Handled by MetaMate"
          value={sessions ? formatPercent(calls.aiShare) : undefined}
          icon={<AutoAwesomeOutlined />}
          description={`${calls.handed} handed to a specialist`}
          color="#36c3e6"
        />
        <StatCard
          title="Questions answered"
          value={questions ? formatPercent(questions.answerRate) : undefined}
          icon={<QuestionAnswerOutlined />}
          description={questions ? `${questions.answered} of ${questions.total} from the knowledge base` : "Loading…"}
          color="#7FB8FF"
        />
        <StatCard title="Average demo length" value={sessions ? formatDuration(calls.avgSeconds) : undefined} icon={<TimerOutlined />} description="From hello to goodbye" color="#5EE6C5" />
      </div>

      <div className="md-grid-2 md-grid-wide">
        <section className="md-panel">
          <div className="md-section-header">
            <div>
              <h3>Live demos over time</h3>
              <p>{range === "24h" ? "Per hour" : "Per day"}, by who finished the call.</p>
            </div>
          </div>
          {isLoading ? (
            <ChartSkeleton />
          ) : (
            <CallsChart buckets={bucketCalls(sessions, range, now)} height={250} />
          )}
        </section>

        <section className="md-panel md-split-card">
          <div className="md-section-header">
            <div>
              <h3>Who finished the demo</h3>
              <p>Share of demos in this period.</p>
            </div>
          </div>
          <div className="md-split-hero">
            <strong>{calls.total ? `${aiPct}%` : "—"}</strong>
            <span>finished by MetaMate on its own</span>
          </div>
          <div className="md-split-bar" aria-hidden="true">
            {calls.aiOnly > 0 && <i className="mc-seg-ai" style={{ flexGrow: calls.aiOnly }} />}
            {calls.handed > 0 && <i className="mc-seg-human" style={{ flexGrow: calls.handed }} />}
          </div>
          <ul className="md-split-legend">
            <li>
              <i className="mc-swatch mc-swatch-ai" /> MetaMate on its own <b>{calls.aiOnly}</b>
            </li>
            <li>
              <i className="mc-swatch mc-swatch-human" /> Handed to a specialist <b>{calls.handed}</b>
            </li>
          </ul>
          <div className="md-split-sub">
            <h4>Handovers by team</h4>
            <BarList items={byDepartment} emptyText="No handovers in this period" limit={4} />
          </div>
        </section>
      </div>

      <div className="md-grid-2">
        <section className="md-panel">
          <div className="md-section-header">
            <div>
              <h3>What visitors ask</h3>
              <p>Questions MetaMate heard, by topic.</p>
            </div>
          </div>
          {questions ? <BarList items={topics} emptyText="No questions in this period" /> : <ChartSkeleton rows />}
        </section>

        <section className="md-panel">
          <div className="md-section-header">
            <div>
              <h3>Questions to teach MetaMate</h3>
              <p>It couldn't answer these well. Add them to the knowledge base.</p>
            </div>
            {questions && <span className="md-pill md-pill-warn">{questions.needsReview} to review</span>}
          </div>
          {!questions?.recentNeedsReview.length ? (
            <div className="mc-barlist-empty">Nothing to review. MetaMate answered everything.</div>
          ) : (
            <ul className="md-questions">
              {questions.recentNeedsReview.slice(0, 6).map((q) => (
                <li key={q.id}>
                  <HelpOutlineRounded fontSize="small" />
                  <div>
                    <p>“{q.question}”</p>
                    <span>
                      {CATEGORY_LABELS[q.category] ?? q.category} · {timeAgo(q.createdAt, now)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="md-panel">
        <div className="md-section-header">
          <div>
            <h3>Demos by product</h3>
            <p>Which products visitors explore most in this period.</p>
          </div>
        </div>
        {sessions ? <BarList items={byProduct} emptyText="No demos in this period" limit={8} /> : <ChartSkeleton rows />}
      </section>
    </>
  );
}
