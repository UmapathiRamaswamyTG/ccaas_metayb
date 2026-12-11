import { useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import Header from "./Header";
import IncomingCallPopup from "../live/IncomingCallPopup";

import "./DashboardLayout.css";

export default function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="md-shell">
      <Sidebar
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      {mobileOpen && (
        <button
          className="md-overlay"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div className="md-workspace">
        <Header
          onMenuClick={() => setMobileOpen(true)}
        />

        <main className="md-content">
          <Outlet />

          <footer className="md-footer">
            <span>© 2026 Metayb · MetaMate</span>

            <span>
              AI intelligence. Human connection.
            </span>
          </footer>
        </main>
      </div>

      <IncomingCallPopup />
    </div>
  );
}