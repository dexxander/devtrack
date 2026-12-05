import { CheckSquare2, Command, LayoutDashboard } from 'lucide-react'

interface SidebarProps { page: 'dashboard' | 'tasks'; onNavigate: (page: 'dashboard' | 'tasks') => void }

export function Sidebar({ page, onNavigate }: SidebarProps) {
  return <aside className="sidebar">
    <div className="brand"><div className="brand-mark"><Command size={18} strokeWidth={2.4} /></div><span>devtrack</span></div>
    <div className="workspace"><div className="workspace-icon">D</div><div><strong>Design team</strong><small>Personal workspace</small></div><span className="workspace-dots">···</span></div>
    <div className="nav-label">WORKSPACE</div>
    <nav className="nav-list">
      <button className={`nav-item ${page === 'dashboard' ? 'active' : ''}`} onClick={() => onNavigate('dashboard')}><LayoutDashboard size={17} />Overview</button>
      <button className={`nav-item ${page === 'tasks' ? 'active' : ''}`} onClick={() => onNavigate('tasks')}><CheckSquare2 size={17} />All tasks</button>
    </nav>
    <div className="sidebar-bottom"><div className="profile"><div className="avatar">JD</div><div><strong>Jordan Davis</strong><small>Free plan</small></div><span className="workspace-dots">···</span></div></div>
  </aside>
}
