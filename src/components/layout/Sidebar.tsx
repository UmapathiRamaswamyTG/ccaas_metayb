import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

import ExpandMore from "@mui/icons-material/ExpandMore";
import ExpandLess from "@mui/icons-material/ExpandLess";

import { useAppSelector } from "../../store/hooks";
import { getUserRole } from "../../config/roles";
import {
  getNavigation,
  isNavGroup,
} from "../../config/navigation";
import type { NavGroupItem } from "../../config/navigation";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

const navItemClass = ({ isActive }: { isActive: boolean }) =>
  `md-nav-item ${isActive ? "md-nav-active" : ""}`;

function NavGroup({
  item,
  onNavigate,
}: {
  item: NavGroupItem;
  onNavigate: () => void;
}) {
  const { pathname } = useLocation();

  const containsActive = item.children.some((child) =>
    pathname.startsWith(child.path)
  );

  const [expanded, setExpanded] = useState(containsActive);

  // Keep the group open while one of its pages is showing.
  const isOpen = expanded || containsActive;

  const Icon = item.icon;
  const Chevron = isOpen ? ExpandLess : ExpandMore;

  return (
    <div className="md-nav-group">
      <button
        type="button"
        className={`md-nav-item md-nav-group-toggle ${
          containsActive ? "md-nav-group-active" : ""
        }`}
        aria-expanded={isOpen}
        onClick={() => setExpanded(!isOpen)}
      >
        <Icon />
        <span>{item.label}</span>
        <Chevron className="md-nav-chevron" />
      </button>

      {isOpen && (
        <div className="md-nav-children">
          {item.children.map((child) => (
            <NavLink
              key={child.path}
              to={child.path}
              onClick={onNavigate}
              className={(state) =>
                `${navItemClass(state)} md-nav-subitem`
              }
            >
              <span>{child.label}</span>
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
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
          if (isNavGroup(item)) {
            return (
              <NavGroup
                key={item.label}
                item={item}
                onNavigate={onClose}
              />
            );
          }

          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={navItemClass}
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
