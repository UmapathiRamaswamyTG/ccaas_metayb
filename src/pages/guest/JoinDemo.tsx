import { useParams } from "react-router-dom";
import "../../components/layout/DashboardLayout.css";

export default function JoinDemo() {
  const { meetingId } = useParams();

  return (
    <div className="md-guest">
      <section className="md-panel">
        <div className="md-eyebrow">
          AN INNOVATION BY METAYB
        </div>

        <h1>MetaMate</h1>

        <h2>Ready to explore?</h2>

        <p>
          Experience an interactive AI-powered product demo.
        </p>

        <p>Meeting: {meetingId}</p>

        <p>No account or password required.</p>

        <button className="md-primary" disabled>
          Join AI demo
        </button>

        <p>
          Meeting validation and LiveKit token integration
          pending.
        </p>
      </section>
    </div>
  );
}