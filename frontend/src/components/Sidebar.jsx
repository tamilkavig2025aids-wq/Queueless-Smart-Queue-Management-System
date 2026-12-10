
import {
  LayoutDashboard,
  Ticket,
  Users,
  Building2,
  Headset,
  BarChart3,
  Settings,
  Activity,
} from "lucide-react";

const navigation = [
  { title: "Dashboard", icon: LayoutDashboard },
  { title: "Queue Management", icon: Ticket },
  { title: "Customers", icon: Users },
  { title: "Organizations", icon: Building2 },
  { title: "Staff & Counters", icon: Headset },
  { title: "Analytics", icon: BarChart3 },
];

function Sidebar({ activePage, setActivePage, mobileMenu, setMobileMenu }) {
  return (
    <>
      {mobileMenu && (
        <button
          className="mobile-overlay"
          aria-label="Close menu"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-logo"><Activity size={25} /></div>
          <div>
            <h2>QUEueless</h2>
            <span>SMART QUEUE SYSTEM</span>
          </div>
          <button className="close-menu" onClick={() => setMobileMenu(false)}>
            ×
          </button>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav className="nav-list">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.title}
                className={`nav-item ${activePage === item.title ? "active" : ""}`}
                onClick={() => {
                  setActivePage(item.title);
                  setMobileMenu(false);
                }}
              >
                <Icon size={19} />
                <span>{item.title}</span>
                {item.title === "Queue Management" && (
                  <span className="nav-count">12</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="workspace-label settings-label">PREFERENCES</div>

        <button
          className={`nav-item ${activePage === "Settings" ? "active" : ""}`}
          onClick={() => setActivePage("Settings")}
        >
          <Settings size={19} />
          <span>Settings</span>
        </button>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon"><Headset size={19} /></div>
            <strong>Need assistance?</strong>
            <p>Our support team is here to help you.</p>
            <button onClick={() => setActivePage("Help & Support")}>
              Contact support
            </button>
          </div>

          <button className="profile-card" onClick={() => setActivePage("Profile")}>
            <div className="avatar">TK</div>
            <div className="profile-info">
              <strong>Admin User</strong>
              <span>Organisation Admin</span>
            </div>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
