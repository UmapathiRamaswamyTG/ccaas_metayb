import { useState } from "react";
import { Alert, CircularProgress, MenuItem, Select } from "@mui/material";
import QuestionAnswerOutlined from "@mui/icons-material/QuestionAnswerOutlined";
import TaskAltOutlined from "@mui/icons-material/TaskAltOutlined";
import ReportProblemOutlined from "@mui/icons-material/ReportProblemOutlined";
import TrendingUpOutlined from "@mui/icons-material/TrendingUpOutlined";

import StatCard from "../../components/dashboard/StatCard";
import QuestionBreakdownChart from "../../components/analytics/QuestionBreakdownChart";
import { useGetAnalyticsSummaryQuery } from "../../store/api/analyticsApi";
import type { QuestionChannel } from "../../store/api/analyticsApi";
import { getApiErrorMessage } from "../../utils/apiError";
import { formatDateTime } from "../../utils/date";

const CATEGORY_LABELS: Record<string, string> = {
  definition: "Definition",
  how_to: "How-to",
  pricing: "Pricing",
  comparison: "Comparison",
  integration: "Integration",
  escalation: "Escalation",
  general: "General",
};

const CHANNEL_LABELS: Record<string, string> = {
  live_call: "Live call",
  website_chat: "Website chat",
  api: "API",
};

const CHANNEL_FILTERS: { value: QuestionChannel | "all"; label: string }[] = [
  { value: "all", label: "All channels" },
  { value: "live_call", label: "Live call" },
  { value: "website_chat", label: "Website chat" },
  { value: "api", label: "API" },
];

export default function Analytics() {
  const [channel, setChannel] = useState<QuestionChannel | "all">("all");

  const { data, isLoading, isError, error } = useGetAnalyticsSummaryQuery(
    channel === "all" ? undefined : { channel }
  );

  const answerRatePct = data?.answerRate != null ? Math.round(data.answerRate * 100) : undefined;

  const categoryRows =
    data?.byCategory
      .map((row) => ({
        key: row.category,
        label: CATEGORY_LABELS[row.category] ?? row.category,
        count: row.count,
        unanswered: row.unanswered,
      }))
      .sort((a, b) => b.count - a.count) ?? [];

  const channelRows =
    data?.byChannel
      .map((row) => ({
        key: row.channel,
        label: CHANNEL_LABELS[row.channel] ?? row.channel,
        count: row.count,
        unanswered: row.unanswered,
      }))
      .sort((a, b) => b.count - a.count) ?? [];

  return (
    <>
      <div className="md-section-header md-heading">
        <div>
          <h1>Analytics</h1>
          <p>Understand demo performance and engagement.</p>
        </div>

        <Select
          size="small"
          value={channel}
          onChange={(e) => setChannel(e.target.value as QuestionChannel | "all")}
          sx={{ minWidth: 170, height: 40 }}
        >
          {CHANNEL_FILTERS.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </Select>
      </div>

      {isError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {getApiErrorMessage(error)}
        </Alert>
      )}

      {isLoading ? (
        <div className="md-empty">
          <CircularProgress size={24} />
        </div>
      ) : !data || data.total === 0 ? (
        <section className="md-panel md-empty">
          <h3>No questions recorded yet</h3>
          <p>Questions visitors ask the agent will appear here once demo calls and chats start coming in.</p>
        </section>
      ) : (
        <>
          <div className="md-stats">
            <StatCard
              title="Questions asked"
              value={data.total}
              icon={<QuestionAnswerOutlined />}
              description="Across all channels"
            />

            <StatCard
              title="Answered"
              value={data.answered}
              icon={<TaskAltOutlined />}
              description="Confidently handled by the agent"
              color="#91D6B0"
            />

            <StatCard
              title="Needs review"
              value={data.needsReview}
              icon={<ReportProblemOutlined />}
              description="Agent could not confidently answer"
              color="#ffb4b4"
            />

            <StatCard
              title="Answer rate"
              value={answerRatePct != null ? `${answerRatePct}%` : "—"}
              icon={<TrendingUpOutlined />}
              description="Share of questions answered"
              color="#B8A5ED"
            />
          </div>

          <div className="md-charts-grid">
            <QuestionBreakdownChart
              title="Questions by category"
              description="What visitors are asking about"
              rows={categoryRows}
              emptyMessage="No categorized questions yet."
            />

            <QuestionBreakdownChart
              title="Questions by channel"
              description="Where the questions came from"
              rows={channelRows}
              emptyMessage="No questions recorded for any channel yet."
            />
          </div>

          <section className="md-panel">
            <div className="md-section-header">
              <h3>Recent questions needing review</h3>
            </div>

            {data.recentNeedsReview.length === 0 ? (
              <div className="md-empty">
                <p>Nothing flagged for review recently. Nice work.</p>
              </div>
            ) : (
              <div className="md-table-wrap">
                <table className="md-table">
                  <thead>
                    <tr>
                      <th>Question</th>
                      <th>Channel</th>
                      <th>Category</th>
                      <th>Asked by</th>
                      <th>When</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentNeedsReview.map((item) => (
                      <tr key={item.id}>
                        <td>{item.question}</td>
                        <td>{CHANNEL_LABELS[item.channel] ?? item.channel}</td>
                        <td style={{ textTransform: "capitalize" }}>
                          {CATEGORY_LABELS[item.category] ?? item.category}
                        </td>
                        <td>{item.askedBy ?? "—"}</td>
                        <td>{formatDateTime(item.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </>
  );
}
