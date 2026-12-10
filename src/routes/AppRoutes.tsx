import { Routes, Route, Navigate, Link } from "react-router-dom";

import { useAppSelector } from "../store/hooks";
import { getUserRole } from "../config/roles";

import ProtectedRoute from "./ProtectedRoute";
import RoleGuard from "./RoleGuard";

import Login from "../pages/Login";

import AdminDashboard from "../pages/admin/AdminDashboard";

import AgentDashboard from "../pages/agent/AgentDashboard";
import JoinDemo from "../pages/guest/JoinDemo";
import LiveDemoRoom from "../pages/guest/LiveDemoRoom";
import KnowledgeBase from "../pages/admin/KnowledgeBase";
import ProductConfiguration from "../pages/admin/ProductConfiguration";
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

        <Route element={<RoleGuard allowedRoles={["ADMIN", "AGENT"]} />}>
          <Route element={<DashboardLayout />}>
            {/* Admin routes */}
            <Route element={<RoleGuard allowedRoles={["ADMIN"]} />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />

              <Route path="/admin/products" element={<ManageProducts />} />

              <Route
                path="/admin/products/configure"
                element={<ProductConfiguration />}
              />

              <Route path="/admin/knowledge" element={<KnowledgeBase />} />

              <Route path="/admin/agents" element={<ManageAgents />} />
            </Route>

            {/* Agent routes */}
            <Route element={<RoleGuard allowedRoles={["AGENT"]} />}>
              <Route path="/agent/dashboard" element={<AgentDashboard />} />

              <Route path="/agent/escalations" element={<Escalations />} />

              <Route path="/products" element={<Products />} />
            </Route>

            {/* Shared routes */}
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
