import { CheckSquare2, Command, LayoutDashboard, LogOut } from "lucide-react";

interface SidebarProps {
  page: "dashboard" | "tasks";
  userEmail: string;
  onNavigate: (page: "dashboard" | "tasks") => void;
  onLogout: () => void;
}

export function Sidebar({
  page,
  userEmail,
  onNavigate,
  onLogout,
}: SidebarProps) {
  const initials =
    userEmail
      .split("@")[0]
      .split(/[._-]/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "U";
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">
          <Command size={18} strokeWidth={2.4} />
        </div>
        <span>devtrack</span>
      </div>
      <div className="workspace">
        <div className="workspace-icon">D</div>
        <div>
          <strong>Design team</strong>
          <small>Personal workspace</small>
        </div>
        <span className="workspace-dots">···</span>
      </div>
      <div className="nav-label">WORKSPACE</div>
      <nav className="nav-list">
        <button
          className={`nav-item ${page === "dashboard" ? "active" : ""}`}
          onClick={() => onNavigate("dashboard")}
        >
          <LayoutDashboard size={17} />
          Overview
        </button>
        <button
          className={`nav-item ${page === "tasks" ? "active" : ""}`}
          onClick={() => onNavigate("tasks")}
        >
          <CheckSquare2 size={17} />
          All tasks
        </button>
      </nav>
      <div className="sidebar-bottom">
        <div className="profile">
          <div className="avatar">{initials}</div>
          <div className="profile-label">
            <strong>{userEmail.split("@")[0]}</strong>
            <small>{userEmail}</small>
          </div>
          <button
            className="icon-button logout-button"
            type="button"
            aria-label="Sign out"
            title="Sign out"
            onClick={onLogout}
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}
