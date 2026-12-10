import { NavLink } from "react-router-dom";

import { useAppSelector } from "../../store/hooks";
import { getUserRole } from "../../config/roles";
import { getNavigation } from "../../config/navigation";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export default function Sidebar({
  open,
  onClose,
}: SidebarProps) {
  const user = useAppSelector(
    (state) => state.auth.user
  );

  const role = getUserRole(user);
  const navigation = getNavigation(role);

  return (
    <aside
      className={`md-sidebar ${
        open ? "md-sidebar-open" : ""
      }`}
    >
      <div className="md-brand">
        <div className="md-logo">M</div>

        <div>
          <div className="md-brand-name">
            Meta<span>Mate</span>
          </div>

          <small>INTELLIGENT DEMO PLATFORM</small>
        </div>
      </div>

      <div className="md-workspace-card">
        <div className="md-workspace-icon">
          {role === "ADMIN" ? "AD" : "AG"}
        </div>

        <div>
          <strong>Metayb workspace</strong>

          <small>
            {role === "ADMIN"
              ? "Administrator"
              : "Demo agent"}
          </small>
        </div>
      </div>

      <div className="md-nav-caption">
        WORKSPACE
      </div>

      <nav className="md-nav">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                `md-nav-item ${
                  isActive ? "md-nav-active" : ""
                }`
              }
            >
              <Icon />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="md-company">
        <small>AN INNOVATION BY</small>

        <strong>
          Metayb<span>.</span>
        </strong>
      </div>
    </aside>
  );
}