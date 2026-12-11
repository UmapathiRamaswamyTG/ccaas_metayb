import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";

import { useGetAnalyticsQuestionsForCallQuery } from "../../store/api/analyticsApi";
import type { CallAnalytics } from "../../store/api/analyticsApi";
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

export default function CallDrilldownDialog({
  call,
  onClose,
}: {
  call: CallAnalytics | null;
  onClose: () => void;
}) {
  const { data: questions, isLoading } = useGetAnalyticsQuestionsForCallQuery(
    call?.liveSessionId ?? "",
    { skip: !call }
  );

  return (
    <Dialog open={Boolean(call)} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>
        {call?.visitorName ?? "Visitor"}
        {call?.productName && ` · ${call.productName}`}
      </DialogTitle>

      <DialogContent>
        {call && (
          <p className="md-hint" style={{ marginTop: -4, marginBottom: 14 }}>
            {call.startedAt && `Started ${formatDateTime(call.startedAt)}`}
            {call.visitorEmail && ` · ${call.visitorEmail}`}
            {` · ${call.questionCount} question${call.questionCount === 1 ? "" : "s"}, ${call.needsReview} needing review`}
          </p>
        )}

        {isLoading ? (
          <div className="md-empty">
            <CircularProgress size={24} />
          </div>
        ) : !questions || questions.length === 0 ? (
          <div className="md-empty">
            <p>No questions were recorded for this call.</p>
          </div>
        ) : (
          <div className="md-table-wrap">
            <table className="md-table">
              <thead>
                <tr>
                  <th>When</th>
                  <th>Question</th>
                  <th>Category</th>
                  <th>Reply</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {questions.map((q) => (
                  <tr key={q.id} className={q.needsReview ? "md-row-alert" : undefined}>
                    <td>{formatDateTime(q.createdAt)}</td>
                    <td>{q.question}</td>
                    <td style={{ textTransform: "capitalize" }}>
                      {CATEGORY_LABELS[q.category] ?? q.category}
                    </td>
                    <td>{q.answerSnippet ?? "—"}</td>
                    <td>
                      <span className={`md-status ${q.needsReview ? "md-status-failed" : "md-status-completed"}`}>
                        <i />
                        {q.needsReview ? "Needs review" : "Answered"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} color="inherit">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}
