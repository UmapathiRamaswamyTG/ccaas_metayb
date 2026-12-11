import { useNavigate, useSearchParams } from "react-router-dom";

import DemoBookingFlow from "../../components/demo/DemoBookingFlow";
import { saveCallSession } from "./liveCallStorage";
import "../../components/layout/DashboardLayout.css";

/**
 * Public demo page for direct links: /videobot?id=<encrypted product id>[&step=later]
 */
export default function VideoBot() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("id") ?? "";

  return (
    <div className="md-guest">
      <section className="md-panel md-videobot vb-panel">
        <div className="md-eyebrow">
          META<span>MATE</span> · AI PRODUCT DEMO
        </div>

        <DemoBookingFlow
          token={token}
          initialStep={searchParams.get("step") === "later" ? "later" : "choose"}
          onCallReady={(join) => {
            saveCallSession({ ...join, demoToken: token });
            navigate(`/video-meet?token=${encodeURIComponent(join.sessionToken)}`);
          }}
        />

        <small className="md-hint">An innovation by Metayb.</small>
      </section>
    </div>
  );
}
