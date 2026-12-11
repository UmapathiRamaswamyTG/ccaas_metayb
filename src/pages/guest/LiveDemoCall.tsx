import { Navigate } from "react-router-dom";

import CallNotice from "../../components/live/CallNotice";
import { loadCallSession } from "./liveCallStorage";

/**
 * Old call address (/videobot/call): calls now live at /video-meet?token=, which also
 * survives a refresh and can be reopened, so send the visitor there.
 */
export default function LiveDemoCall() {
  const call = loadCallSession();
  if (call) {
    return <Navigate to={`/video-meet?token=${encodeURIComponent(call.sessionToken)}`} replace />;
  }
  return (
    <CallNotice title="No active demo">
      <p>
        This call has ended or was opened in another tab. You can start a new demo from the
        website you came from.
      </p>
    </CallNotice>
  );
}
