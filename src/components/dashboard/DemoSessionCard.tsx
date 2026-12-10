import { useNavigate } from "react-router-dom";
import VideoCallOutlined from "@mui/icons-material/VideoCallOutlined";

export interface DemoSession {
  id: string;
  product: string;
  prospect: string;
  status: string;
}

interface DemoSessionCardProps {
  title?: string;
  sessions?: DemoSession[];
}

export default function DemoSessionCard({
  title = "Recent demo sessions",
  sessions,
}: DemoSessionCardProps) {
  const navigate = useNavigate();

  return (
    <section className="md-panel">
      <div className="md-section-header">
        <div>
          <h3>{title}</h3>
          <p>Track your product demonstrations.</p>
        </div>

        <button
          className="md-secondary"
          onClick={() => navigate("/demos")}
        >
          View all →
        </button>
      </div>

      {!sessions?.length ? (
        <div className="md-empty">
          <VideoCallOutlined
            sx={{
              fontSize: 45,
              color: "#C8F58D",
            }}
          />

          <h3>
            {sessions
              ? "No demo sessions yet"
              : "Demo sessions"}
          </h3>

          <p>
            {sessions
              ? "Your upcoming demos will appear here."
              : "Session data will appear after API integration."}
          </p>
        </div>
      ) : (
        sessions.map((session) => (
          <div
            className="md-session-row"
            key={session.id}
          >
            <strong>{session.product}</strong>
            <span>{session.prospect}</span>
            <span>{session.status}</span>
          </div>
        ))
      )}
    </section>
  );
}