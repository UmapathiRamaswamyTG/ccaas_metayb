import { lazy, Suspense } from "react";
import type { ReactNode } from "react";
import { Routes, Route, Navigate, Link } from "react-router-dom";

import { useAppSelector } from "../store/hooks";
import { getUserRole } from "../config/roles";
import { ESCALATIONS_PATH, KNOWLEDGE_BASE_PATH } from "../config/navigation";

import ProtectedRoute from "./ProtectedRoute";
import RoleGuard from "./RoleGuard";

import Login from "../pages/Login";

import AdminDashboard from "../pages/admin/AdminDashboard";

import AgentDashboard from "../pages/agent/AgentDashboard";
import JoinDemo from "../pages/guest/JoinDemo";
import LiveDemoRoom from "../pages/guest/LiveDemoRoom";
import VideoBot from "../pages/guest/VideoBot";

// Call pages pull in LiveKit (large); load them only when a call is opened,
// so the embedded chat widget stays light.
const LiveDemoCall = lazy(() => import("../pages/guest/LiveDemoCall"));
const VideoMeet = lazy(() => import("../pages/guest/VideoMeet"));
const SpecialistCall = lazy(() => import("../pages/live/SpecialistCall"));

const CallLoading = ({ children }: { children: ReactNode }) => (
  <Suspense
    fallback={
      <div className="md-guest">
        <div className="md-panel">Connecting…</div>
      </div>
    }
  >
    {children}
  </Suspense>
);
import SitePreview from "../pages/preview/SitePreview";
import ChatWidget from "../pages/guest/ChatWidget";
import KnowledgeBase from "../pages/admin/KnowledgeBase";
import ManageProducts from "../pages/admin/ManageProducts";
import ManageAgents from "../pages/admin/ManageAgents";
import Escalations from "../pages/agent/Escalations";
import DemoSessions from "../pages/shared/DemoSessions";
import DemoHistory from "../pages/shared/DemoHistory";
import Analytics from "../pages/shared/Analytics";
import DashboardLayout from "../components/layout/DashboardLayout";
import Products from "../pages/shared/Products";

function DashboardRedirect() {
  const user = useAppSelector((state) => state.auth.user);

  const role = getUserRole(user);

  if (role === "ADMIN") {
    return <Navigate to="/admin/dashboard" replace />;
  }

  if (role === "AGENT") {
    return <Navigate to="/agent/dashboard" replace />;
  }

  return <Navigate to="/access-denied" replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      <Route path="/login" element={<Login />} />

      {/* Guest routes - No login required */}
      <Route path="/join/:meetingId" element={<JoinDemo />} />

      <Route path="/meeting/:meetingId" element={<LiveDemoRoom />} />

      {/* Public AI video demo; ?id= is an encrypted product id */}
      <Route path="/videobot" element={<VideoBot />} />

      {/* The visitor's live AI video call (session kept in sessionStorage) */}
      <Route path="/videobot/call" element={
          <CallLoading>
            <LiveDemoCall />
          </CallLoading>
        } />

      {/* The visitor's meeting page: ?demo=<product link> starts a call, ?token=<call link> joins it */}
      <Route path="/video-meet" element={
          <CallLoading>
            <VideoMeet />
          </CallLoading>
        } />

      {/* Public chat panel loaded by /widget.js on customer websites */}
      <Route path="/widget" element={<ChatWidget />} />

      <Route
        path="/access-denied"
        element={
          <div className="md-guest">
            <div className="md-panel">
              <h1>Access unavailable</h1>
              <p>Your account role is not recognized.</p>
              <Link to="/login">Back to login</Link>
            </div>
          </div>
        }
      />

      {/* Authenticated routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardRedirect />} />

        {/* Standalone preview window (no dashboard chrome), admin only */}
        <Route element={<RoleGuard allowedRoles={["ADMIN"]} />}>
          <Route
            path="/preview/products/:productId"
            element={<SitePreview />}
          />

          <Route
            path="/preview/sources/:sourceId"
            element={<SitePreview />}
          />
        </Route>

        <Route element={<RoleGuard allowedRoles={["ADMIN", "AGENT"]} />}>
          {/* Specialist joins a live demo full screen (no dashboard chrome) */}
          <Route path="/live/:sessionId" element={
              <CallLoading>
                <SpecialistCall />
              </CallLoading>
            } />

          <Route element={<DashboardLayout />}>
            {/* Admin routes */}
            <Route element={<RoleGuard allowedRoles={["ADMIN"]} />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />

              <Route path="/admin/products" element={<ManageProducts />} />

              <Route
                path="/admin/products/configure"
                element={
                  <Navigate
                    to={`${KNOWLEDGE_BASE_PATH}?tab=products`}
                    replace
                  />
                }
              />

              <Route
                path={KNOWLEDGE_BASE_PATH}
                element={<KnowledgeBase />}
              />

              <Route
                path="/admin/knowledge"
                element={<Navigate to={KNOWLEDGE_BASE_PATH} replace />}
              />

              <Route path="/admin/agents" element={<ManageAgents />} />
            </Route>

            {/* Agent routes */}
            <Route element={<RoleGuard allowedRoles={["AGENT"]} />}>
              <Route path="/agent/dashboard" element={<AgentDashboard />} />

              <Route
                path="/agent/escalations"
                element={<Navigate to={ESCALATIONS_PATH} replace />}
              />

              <Route path="/products" element={<Products />} />
            </Route>

            {/* Shared routes */}
            <Route path={ESCALATIONS_PATH} element={<Escalations />} />

            <Route path="/demos" element={<DemoSessions />} />

            <Route path="/history" element={<DemoHistory />} />

            <Route path="/analytics" element={<Analytics />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
