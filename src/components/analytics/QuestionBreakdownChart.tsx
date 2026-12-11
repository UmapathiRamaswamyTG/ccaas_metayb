interface BreakdownRow {
  key: string;
  label: string;
  count: number;
  unanswered: number;
}

export default function QuestionBreakdownChart({
  title,
  description,
  rows,
  emptyMessage,
}: {
  title: string;
  description?: string;
  rows: BreakdownRow[];
  emptyMessage: string;
}) {
  const maxCount = Math.max(1, ...rows.map((row) => row.count));

  return (
    <section className="md-panel md-chart-panel">
      <div className="md-section-header">
        <div>
          <h3>{title}</h3>
          {description && <p className="md-hint" style={{ marginTop: 4 }}>{description}</p>}
        </div>

        {rows.length > 0 && (
          <div className="md-chart-legend">
            <span><i className="md-legend-swatch md-legend-answered" /> Answered</span>
            <span><i className="md-legend-swatch md-legend-review" /> Needs review</span>
          </div>
        )}
      </div>

      {rows.length === 0 ? (
        <div className="md-empty">
          <p>{emptyMessage}</p>
        </div>
      ) : (
        <div className="md-chart-rows">
          {rows.map((row) => {
            const answered = row.count - row.unanswered;
            const answeredPct = (answered / maxCount) * 100;
            const unansweredPct = (row.unanswered / maxCount) * 100;

            return (
              <div className="md-chart-row" key={row.key}>
                <div className="md-chart-row-label">{row.label}</div>

                <div
                  className="md-chart-track"
                  role="img"
                  aria-label={`${row.label}: ${row.count} question${row.count === 1 ? "" : "s"}, ${row.unanswered} needing review`}
                >
                  {answered > 0 && (
                    <div
                      className="md-chart-fill md-chart-fill-answered"
                      style={{
                        width: `${answeredPct}%`,
                        borderRadius: row.unanswered > 0 ? 0 : "0 4px 4px 0",
                      }}
                    />
                  )}
                  {row.unanswered > 0 && (
                    <div
                      className="md-chart-fill md-chart-fill-review"
                      style={{ width: `${unansweredPct}%`, marginLeft: answered > 0 ? 2 : 0 }}
                    />
                  )}
                </div>

                <div className="md-chart-row-value">{row.count}</div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
