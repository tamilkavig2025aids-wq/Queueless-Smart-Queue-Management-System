
import { useState } from "react";
import { useAuth } from "./context/AuthContext";

import QueueDisplay from "./pages/QueueDisplay";
import Login from "./pages/Login";
import CustomerDashboard from "./pages/CustomerDashboard";
import StaffDashboard from "./pages/StaffDashboard";

import {
  LayoutDashboard,
  Ticket,
  Users,
  Building2,
  Headset,
  Bell,
  Search,
  ChevronDown,
  Clock3,
  CheckCircle2,
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal,
  Plus,
  Menu,
  CalendarDays,
} from "lucide-react";

import StatCard from "./components/StatCard";
import Sidebar from "./components/Sidebar";
import "./App.css";

const tokens = [
  { token: "A-102", name: "Arun Kumar", service: "General Enquiry", status: "Waiting", time: "09:42 AM", color: "blue" },
  { token: "A-103", name: "Priya Sharma", service: "Document Verification", status: "Serving", time: "09:48 AM", color: "purple" },
  { token: "A-104", name: "Rahul Kumar", service: "Fee Payment", status: "Waiting", time: "09:51 AM", color: "orange" },
  { token: "A-105", name: "Divya S", service: "General Enquiry", status: "Completed", time: "09:55 AM", color: "green" },
  { token: "A-106", name: "Karthik M", service: "Document Verification", status: "Waiting", time: "10:02 AM", color: "blue" },
];

const counters = [
  { name: "Counter 01", service: "General Enquiry", staff: "Anitha R", status: "Active", token: "A-101" },
  { name: "Counter 02", service: "Document Verification", staff: "Suresh K", status: "Active", token: "A-103" },
  { name: "Counter 03", service: "Fee Payment", staff: "Not assigned", status: "Available", token: "--" },
];

function App() {
  const { user, loading, logout } = useAuth();

  // All hooks must execute before conditional returns.
  const [activePage, setActivePage] = useState("Dashboard");
  const [search, setSearch] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  // Public digital queue display.
  if (window.location.pathname.startsWith("/display/")) {
    return <QueueDisplay />;
  }

  // Authentication loading.
  if (loading) {
    return <div className="auth-page">Checking login session...</div>;
  }

  // User login.
  if (!user) {
    return <Login />;
  }

  // Customer dashboard.
  if (user.role === "customer") {
    return <CustomerDashboard />;
  }

  // Staff dashboard.
  if (user.role === "staff") {
    return <StaffDashboard />;
  }

  const filteredTokens = tokens.filter((item) =>
    `${item.token} ${item.name} ${item.service} ${item.status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        mobileMenu={mobileMenu}
        setMobileMenu={setMobileMenu}
      />

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setMobileMenu(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            <div className="breadcrumb">
              <span>Workspace</span>
              <span className="breadcrumb-divider">/</span>
              <strong>{activePage}</strong>
            </div>
          </div>

          <div className="topbar-right">
            <div className="search-box">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search anything..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <kbd>Ctrl K</kbd>
            </div>

            <div className="notification-wrap">
              <button
                className="icon-button notification-button"
                onClick={() => setShowNotifications((previous) => !previous)}
                aria-label="Notifications"
              >
                <Bell size={20} />
                <span className="notification-dot" />
              </button>

              {showNotifications && (
                <div className="notification-popover">
                  <strong>Notifications</strong>
                  <p>3 customers are currently waiting in the queue.</p>
                  <p>Counter 03 is available for service.</p>
                </div>
              )}
            </div>

            <button className="primary-button" onClick={logout}>
              Logout
            </button>
          </div>
        </header>

        {activePage === "Dashboard" ? (
          <div className="dashboard-content">
            <section className="welcome-section">
              <div>
                <div className="date-label">
                  <CalendarDays size={15} />
                  Monday, December 7, 2026
                </div>

                <h1>
                  Good morning, Admin <span>👋</span>
                </h1>

                <p>Here's what's happening with your queue today.</p>
              </div>

              <button
                className="primary-button"
                onClick={() => setActivePage("Queue Management")}
              >
                <Plus size={18} />
                Manage Queue
              </button>
            </section>

            <section className="organization-banner">
              <div className="organization-icon">
                <Building2 size={23} />
              </div>

              <div className="organization-details">
                <span>YOUR ORGANIZATION</span>
                <strong>QUEueless Demo College</strong>
              </div>

              <div className="organization-status">
                <span className="status-pulse" />
                System Operational
              </div>
            </section>

            <section className="stats-grid">
              <StatCard
                title="Total Tokens Today"
                value="128"
                change="+12.5%"
                positive
                description="Compared to yesterday"
                icon={Ticket}
                iconClass="stat-blue"
              />

              <StatCard
                title="Currently Waiting"
                value="24"
                change="+4.2%"
                positive={false}
                description="Customers in queue"
                icon={Clock3}
                iconClass="stat-orange"
              />

              <StatCard
                title="Currently Serving"
                value="08"
                change="+2.4%"
                positive
                description="Across all counters"
                icon={Users}
                iconClass="stat-purple"
              />

              <StatCard
                title="Completed Today"
                value="96"
                change="+18.2%"
                positive
                description="Successfully served"
                icon={CheckCircle2}
                iconClass="stat-green"
              />
            </section>

            <section className="dashboard-grid">
              <div className="panel queue-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Recent Queue Activity</h2>
                    <p>Monitor the latest customer tokens</p>
                  </div>

                  <button
                    className="text-button"
                    onClick={() => setActivePage("Queue Management")}
                  >
                    View all <ArrowUpRight size={16} />
                  </button>
                </div>

                <div className="table-scroll">
                  <table className="queue-table">
                    <thead>
                      <tr>
                        <th>TOKEN</th>
                        <th>CUSTOMER</th>
                        <th>SERVICE</th>
                        <th>TIME</th>
                        <th>STATUS</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredTokens.map((item) => (
                        <tr key={item.token}>
                          <td>
                            <span className={`token-badge ${item.color}`}>
                              {item.token}
                            </span>
                          </td>

                          <td>
                            <strong className="customer-name">
                              {item.name}
                            </strong>
                          </td>

                          <td>{item.service}</td>
                          <td>{item.time}</td>

                          <td>
                            <span
                              className={`status-badge ${item.status.toLowerCase()}`}
                            >
                              {item.status}
                            </span>
                          </td>
                        </tr>
                      ))}

                      {filteredTokens.length === 0 && (
                        <tr>
                          <td colSpan="5" className="empty-state">
                            No matching tokens found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="table-footer">
                  Showing {filteredTokens.length} of {tokens.length} recent
                  tokens
                </div>
              </div>

              <div className="panel counters-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Counter Overview</h2>
                    <p>Current counter availability</p>
                  </div>

                  <button className="more-button" aria-label="More options">
                    <MoreHorizontal size={21} />
                  </button>
                </div>

                <div className="counter-list">
                  {counters.map((counter) => (
                    <div className="counter-item" key={counter.name}>
                      <div className="counter-symbol">
                        <Headset size={19} />
                      </div>

                      <div className="counter-details">
                        <strong>{counter.name}</strong>
                        <span>{counter.service}</span>
                        <small>Staff: {counter.staff}</small>
                      </div>

                      <div className="counter-right">
                        <span
                          className={`counter-status ${counter.status.toLowerCase()}`}
                        >
                          {counter.status}
                        </span>
                        <small>{counter.token}</small>
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  className="add-counter-button"
                  onClick={() => setActivePage("Staff & Counters")}
                >
                  <Plus size={17} />
                  Manage counters
                </button>
              </div>
            </section>

            <section className="bottom-grid">
              <div className="panel performance-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Queue Performance</h2>
                    <p>Today's service summary</p>
                  </div>

                  <span className="period-label">
                    Today <ChevronDown size={15} />
                  </span>
                </div>

                <div className="performance-content">
                  <div className="performance-ring">
                    <div className="ring-inner">
                      <strong>75%</strong>
                      <span>Efficiency</span>
                    </div>
                  </div>

                  <div className="performance-legend">
                    <div>
                      <span className="legend-dot completed-dot" />
                      Completed <strong>96</strong>
                    </div>

                    <div>
                      <span className="legend-dot waiting-dot" />
                      Waiting <strong>24</strong>
                    </div>

                    <div>
                      <span className="legend-dot serving-dot" />
                      Serving <strong>08</strong>
                    </div>
                  </div>
                </div>
              </div>

              <div className="panel waiting-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Average Waiting Time</h2>
                    <p>Estimated customer waiting time</p>
                  </div>

                  <div className="waiting-icon">
                    <Clock3 size={20} />
                  </div>
                </div>

                <div className="waiting-value">
                  12 <span>min</span>
                </div>

                <div className="waiting-trend">
                  <span>
                    <ArrowDownRight size={16} />
                    8.5%
                  </span>
                  <p>Lower than yesterday</p>
                </div>

                <div className="waiting-progress">
                  <span />
                </div>

                <small className="waiting-note">
                  Target average: 15 minutes
                </small>
              </div>
            </section>

            <footer className="dashboard-footer">
              <span>
                © 2026 QUEueless. Smart queues, better experiences.
              </span>

              <span>
                <span className="status-pulse" />
                All systems operational
              </span>
            </footer>
          </div>
        ) : (
          <div className="placeholder-page">
            <div className="placeholder-icon">
              <LayoutDashboard size={30} />
            </div>

            <h1>{activePage}</h1>

            <p>
              This section is part of the QUEueless dashboard.
              We'll build its functionality in the upcoming steps.
            </p>

            <button
              className="primary-button"
              onClick={() => setActivePage("Dashboard")}
            >
              Back to Dashboard
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
