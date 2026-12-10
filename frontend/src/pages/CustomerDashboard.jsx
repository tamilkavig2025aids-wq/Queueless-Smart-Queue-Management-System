
import { useEffect, useState } from "react";
import {
    Activity,
    Ticket,
    Clock3,
    CheckCircle2,
    Building2,
    BriefcaseBusiness,
    LogOut,
    RefreshCw,
    ArrowRight,
    Sparkles,
    Users,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import API from "../services/api";
import NotificationCenter from "../components/NotificationCenter";
import TokenAttachment from "../components/TokenAttachment";
import QueueAssistant from "../components/QueueAssistant";
import "./CustomerDashboard.css";

function CustomerDashboard() {
    const { user, logout, socket } = useAuth();

    const [organizations, setOrganizations] = useState([]);
    const [services, setServices] = useState([]);

    const [organizationId, setOrganizationId] = useState("");
    const [serviceId, setServiceId] = useState("");

    const [tokens, setTokens] = useState([]);
    const [currentToken, setCurrentToken] = useState(null);

    const [loading, setLoading] = useState(true);
    const [loadingTokens, setLoadingTokens] = useState(true);
    const [generating, setGenerating] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchOrganizations = async () => {
            try {
                const response = await API.get("/organizations");
                setOrganizations(response.data.organizations || []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load organizations."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchOrganizations();
    }, []);

    useEffect(() => {
        if (!organizationId) {
            setServices([]);
            setServiceId("");
            return;
        }

        const fetchServices = async () => {
            try {
                setServices([]);
                setServiceId("");

                const response = await API.get(
                    `/services?organizationId=${organizationId}`
                );

                setServices(response.data.services || []);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load services."
                );
            }
        };

        fetchServices();
    }, [organizationId]);

    const fetchMyTokens = async () => {
        setLoadingTokens(true);

        try {
            const response = await API.get("/tokens/my-tokens");
            setTokens(response.data.tokens || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load your tokens."
            );
        } finally {
            setLoadingTokens(false);
        }
    };

    useEffect(() => {
        fetchMyTokens();
    }, []);

    useEffect(() => {
        if (!socket) return undefined;
        const refreshTokens = () => fetchMyTokens();
        socket.on("token:status", refreshTokens);
        socket.on("queue:updated", refreshTokens);
        return () => {
            socket.off("token:status", refreshTokens);
            socket.off("queue:updated", refreshTokens);
        };
    }, [socket]);

    const handleGenerateToken = async () => {
        setError("");
        setMessage("");
        setCurrentToken(null);
        setGenerating(true);

        try {
            const response = await API.post("/tokens", {
                organizationId,
                serviceId,
            });

            setCurrentToken(response.data.token);
            setMessage(
                response.data.message || "Token generated successfully."
            );

            await fetchMyTokens();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to generate token."
            );
        } finally {
            setGenerating(false);
        }
    };

    const getStatusClass = (status) => {
        return (status || "").toLowerCase();
    };

    const waitingCount = tokens.filter(
        (token) => ["waiting", "called"].includes(token.status)
    ).length;

    const completedCount = tokens.filter(
        (token) => token.status === "completed"
    ).length;

    if (loading) {
        return (
            <div className="customer-loading">
                <Activity size={30} className="customer-spin" />
                <p>Loading your dashboard...</p>
            </div>
        );
    }

    return (
        <div className="customer-dashboard">

            <header className="customer-header">
                <div className="customer-brand">
                    <div className="customer-logo">
                        <Activity size={25} />
                    </div>

                    <div>
                        <h2>QUEueless</h2>
                        <span>SMART QUEUE MANAGEMENT</span>
                    </div>
                </div>

                <div className="customer-header-right">
                    <NotificationCenter />
                    <div className="customer-profile">
                        <div className="customer-avatar">
                            {(user?.name || "U").charAt(0).toUpperCase()}
                        </div>

                        <div>
                            <strong>{user?.name || "Customer"}</strong>
                            <span>Customer</span>
                        </div>
                    </div>

                    <button
                        className="customer-logout"
                        onClick={logout}
                    >
                        <LogOut size={17} />
                        Logout
                    </button>
                </div>
            </header>

            <main className="customer-main">

                <section className="customer-welcome">
                    <div>
                        <span className="customer-eyebrow">
                            <Sparkles size={15} />
                            YOUR DIGITAL QUEUE
                        </span>

                        <h1>
                            Welcome back, {user?.name || "Customer"}!
                        </h1>

                        <p>
                            Skip the physical queue. Generate your token
                            and track your turn from anywhere.
                        </p>
                    </div>

                    <div className="welcome-illustration">
                        <Ticket size={65} />
                    </div>
                </section>

                <section className="customer-stats">

                    <div className="customer-stat-card">
                        <div className="customer-stat-icon blue">
                            <Ticket size={23} />
                        </div>

                        <div>
                            <span>Total Tokens</span>
                            <h2>{tokens.length}</h2>
                        </div>
                    </div>

                    <div className="customer-stat-card">
                        <div className="customer-stat-icon orange">
                            <Clock3 size={23} />
                        </div>

                        <div>
                            <span>Active Tokens</span>
                            <h2>{waitingCount}</h2>
                        </div>
                    </div>

                    <div className="customer-stat-card">
                        <div className="customer-stat-icon green">
                            <CheckCircle2 size={23} />
                        </div>

                        <div>
                            <span>Completed</span>
                            <h2>{completedCount}</h2>
                        </div>
                    </div>

                </section>

                <section className="customer-content-grid">

                    <div className="customer-card generate-card">
                        <div className="customer-section-heading">
                            <div className="heading-icon">
                                <Ticket size={22} />
                            </div>

                            <div>
                                <h2>Generate Your Token</h2>
                                <p>Choose a service and join the virtual queue.</p>
                            </div>
                        </div>

                        <div className="customer-form">

                            <label htmlFor="organization">
                                <Building2 size={16} />
                                Select Organization
                            </label>

                            <select
                                id="organization"
                                value={organizationId}
                                onChange={(e) =>
                                    setOrganizationId(e.target.value)
                                }
                            >
                                <option value="">Choose an organization</option>

                                {organizations.map((organization) => (
                                    <option
                                        key={organization._id}
                                        value={organization._id}
                                    >
                                        {organization.name}
                                    </option>
                                ))}
                            </select>

                            <label htmlFor="service">
                                <BriefcaseBusiness size={16} />
                                Select Service
                            </label>

                            <select
                                id="service"
                                value={serviceId}
                                onChange={(e) => setServiceId(e.target.value)}
                                disabled={!organizationId || services.length === 0}
                            >
                                <option value="">Choose a service</option>

                                {services.map((service) => (
                                    <option
                                        key={service._id}
                                        value={service._id}
                                    >
                                        {service.name} (
                                        {service.averageServiceTime} min)
                                    </option>
                                ))}
                            </select>

                            {organizationId && services.length === 0 && (
                                <p className="customer-hint">
                                    No services are available for this organization.
                                </p>
                            )}

                            {error && (
                                <div className="customer-alert error">
                                    {error}
                                </div>
                            )}

                            {message && (
                                <div className="customer-alert success">
                                    {message}
                                </div>
                            )}

                            <button
                                className="generate-token-button"
                                onClick={handleGenerateToken}
                                disabled={
                                    !organizationId ||
                                    !serviceId ||
                                    generating
                                }
                            >
                                {generating ? (
                                    <>
                                        <RefreshCw size={18} className="customer-spin" />
                                        Generating Token...
                                    </>
                                ) : (
                                    <>
                                        Generate My Token
                                        <ArrowRight size={18} />
                                    </>
                                )}
                            </button>

                        </div>
                    </div>

                    <div className="customer-card current-token-card">
                        <div className="customer-section-heading">
                            <div className="heading-icon purple">
                                <Clock3 size={22} />
                            </div>

                            <div>
                                <h2>Current Token</h2>
                                <p>Your latest generated queue token.</p>
                            </div>
                        </div>

                        {currentToken ? (
                            <div className="current-token-details">
                                <span className="token-label">YOUR TOKEN NUMBER</span>

                                <h1>{currentToken.tokenNumber}</h1>

                                <div className="token-detail-row">
                                    <span>Queue Position</span>
                                    <strong>
                                        {currentToken.queuePosition ?? "N/A"}
                                    </strong>
                                </div>

                                <div className="token-detail-row">
                                    <span>Estimated Waiting</span>
                                    <strong>
                                        {currentToken.estimatedWaitTime ?? 0} min
                                    </strong>
                                </div>

                                <div className="token-detail-row">
                                    <span>Status</span>
                                    <span className={`customer-status ${getStatusClass(currentToken.status)}`}>
                                        {currentToken.status}
                                    </span>
                                </div>
                            </div>
                        ) : (
                            <div className="no-current-token">
                                <div className="empty-token-icon">
                                    <Ticket size={38} />
                                </div>

                                <h3>No token generated yet</h3>

                                <p>
                                    Your latest token details will appear here
                                    after you join a queue.
                                </p>
                            </div>
                        )}
                    </div>

                </section>

                <section className="customer-card token-history-card">

                    <div className="history-heading">
                        <div className="customer-section-heading">
                            <div className="heading-icon green">
                                <Users size={22} />
                            </div>

                            <div>
                                <h2>My Tokens</h2>
                                <p>Track all your previously generated tokens.</p>
                            </div>
                        </div>

                        <button
                            className="refresh-token-button"
                            onClick={fetchMyTokens}
                            disabled={loadingTokens}
                        >
                            <RefreshCw
                                size={16}
                                className={loadingTokens ? "customer-spin" : ""}
                            />
                            Refresh
                        </button>
                    </div>

                    {loadingTokens ? (
                        <div className="customer-empty">
                            Loading your tokens...
                        </div>
                    ) : tokens.length === 0 ? (
                        <div className="customer-empty">
                            <Ticket size={35} />
                            <h3>No tokens found</h3>
                            <p>Generate your first token to see it here.</p>
                        </div>
                    ) : (
                        <div className="customer-table-wrapper">
                            <table className="customer-table">
                                <thead>
                                    <tr>
                                        <th>TOKEN</th>
                                        <th>ORGANIZATION</th>
                                        <th>SERVICE</th>
                                        <th>POSITION</th>
                                        <th>WAIT TIME</th>
                                        <th>STATUS</th>
                                        <th>FILE</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {tokens.map((token) => (
                                        <tr key={token._id}>
                                            <td>
                                                <strong className="customer-token-number">
                                                    {token.tokenNumber}
                                                </strong>
                                            </td>

                                            <td>
                                                {token.organization?.name || "N/A"}
                                            </td>

                                            <td>
                                                {token.service?.name || "N/A"}
                                            </td>

                                            <td>
                                                {token.queuePosition ?? "N/A"}
                                            </td>

                                            <td>
                                                {token.estimatedWaitTime ?? 0} min
                                            </td>

                                            <td>
                                                <span className={`customer-status ${getStatusClass(token.status)}`}>
                                                    {token.status}
                                                </span>
                                            </td>
                                            <td><TokenAttachment token={token} /></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                </section>

                <QueueAssistant tokens={tokens} />

                <footer className="customer-footer">
                    <span>
                        © 2026 QUEueless. Smart queues, better experiences.
                    </span>

                    <span>
                        <span className="footer-status-dot" />
                        Your queue experience, simplified.
                    </span>
                </footer>

            </main>
        </div>
    );
}

export default CustomerDashboard;
