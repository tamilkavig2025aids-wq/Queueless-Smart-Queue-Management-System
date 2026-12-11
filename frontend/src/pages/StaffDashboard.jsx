
import { QRCodeSVG } from "qrcode.react";
import "./StaffDashboard.css";
import { useCallback, useEffect, useState } from "react";
import {
        Activity,
    RefreshCw,
    LogOut,
    Users,
    Clock,
    CheckCircle,
    PhoneCall,
    Play,
    Check,
    AlertCircle,
    UserPlus,
    Printer,
    Monitor
} from "lucide-react";

import API from "../services/api";
import NotificationCenter from "../components/NotificationCenter";
import { useAuth } from "../context/AuthContext";

function StaffDashboard() {
    const { user, logout, socket } = useAuth();

    const [services, setServices] = useState([]);
    const [serviceId, setServiceId] = useState("");
    const [organization, setOrganization] = useState(null);
    const [queue, setQueue] = useState([]);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [actionLoading, setActionLoading] = useState("");
    const [walkInLoading, setWalkInLoading] = useState(false);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [customerName, setCustomerName] = useState("");
    const [phone, setPhone] = useState("");
    const [generatedToken, setGeneratedToken] = useState(null);

    const organizationId = user?.organization;

    // Load organization and services
    const loadInitialData = useCallback(async () => {
        if (!organizationId) {
            setError(
                "Your staff account is not assigned to an organization."
            );
            setLoading(false);
            return;
        }

        try {
            setError("");

            const [serviceResponse, organizationResponse] =
                await Promise.all([
                    API.get(
                        `/services?organizationId=${organizationId}`
                    ),
                    API.get("/organizations")
                ]);

            const availableServices =
                serviceResponse.data.services || [];

            setServices(availableServices);

            const selectedOrganization = (
                organizationResponse.data.organizations || []
            ).find((org) => org._id === organizationId);

            setOrganization(selectedOrganization || null);

            if (availableServices.length > 0) {
                setServiceId(availableServices[0]._id);
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load staff dashboard."
            );
        } finally {
            setLoading(false);
        }
    }, [organizationId]);

    // Fetch queue
    const fetchQueue = useCallback(async () => {
        if (!serviceId) {
            setQueue([]);
            return;
        }

        try {
            setRefreshing(true);

            const response = await API.get(
                `/queue?serviceId=${serviceId}`
            );

            setQueue(response.data.queue || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to retrieve queue."
            );
        } finally {
            setRefreshing(false);
        }
    }, [serviceId]);

    useEffect(() => {
        loadInitialData();
    }, [loadInitialData]);

    useEffect(() => {
        fetchQueue();
    }, [fetchQueue]);

    // Realtime queue updates
    useEffect(() => {
        if (!socket) return undefined;

        const refreshQueue = () => fetchQueue();

        socket.on("queue:updated", refreshQueue);

        return () => {
            socket.off("queue:updated", refreshQueue);
        };
    }, [socket, fetchQueue]);

    // Register walk-in customer
    const handleWalkInRegistration = async (event) => {
        event.preventDefault();

        if (!customerName.trim() || !serviceId) {
            setError(
                "Please enter the customer name and select a service."
            );
            return;
        }

        try {
            setWalkInLoading(true);
            setError("");
            setMessage("");
            setGeneratedToken(null);

            const response = await API.post("/tokens/walk-in", {
                organizationId,
                serviceId,
                customerName: customerName.trim(),
                phone: phone.trim()
            });

            const newToken = response.data.token;

            setGeneratedToken(newToken);

            setMessage(
                `Token ${newToken.tokenNumber} generated successfully.`
            );

            setCustomerName("");
            setPhone("");

            await fetchQueue();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to register walk-in customer."
            );
        } finally {
            setWalkInLoading(false);
        }
    };

    // Print token
    const handlePrintToken = () => {
        if (!generatedToken) return;
        window.print();
    };
    // Open public digital queue display
const handleOpenDigitalDisplay = () => {
    if (!organizationId || !serviceId) {
        setError("Please select a service before opening the digital display.");
        return;
    }

    const displayUrl = `/display/${organizationId}/${serviceId}`;

    window.open(
        displayUrl,
        "_blank",
        "noopener,noreferrer"
    );
};

    // Call next customer
    const handleCallNext = async () => {
        try {
            setActionLoading("call");
            setError("");
            setMessage("");

            const response = await API.post("/queue/call-next", {
                serviceId
            });

            setMessage(
                `${response.data.token.tokenNumber} called successfully.`
            );

            await fetchQueue();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to call next customer."
            );
        } finally {
            setActionLoading("");
        }
    };

    // Start serving
    const handleStartServing = async (tokenId) => {
        try {
            setActionLoading(tokenId);
            setError("");
            setMessage("");

            const response = await API.patch(
                `/queue/${tokenId}/start`
            );

            setMessage(
                `${response.data.token.tokenNumber} service started.`
            );

            await fetchQueue();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to start service."
            );
        } finally {
            setActionLoading("");
        }
    };

    // Complete service
    const handleComplete = async (tokenId) => {
        try {
            setActionLoading(tokenId);
            setError("");
            setMessage("");

            const response = await API.patch(
                `/queue/${tokenId}/complete`
            );

            setMessage(
                `${response.data.token.tokenNumber} completed successfully.`
            );

            await fetchQueue();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to complete service."
            );
        } finally {
            setActionLoading("");
        }
    };

    // Logout
    const handleLogout = async () => {
        try {
            await logout();
        } catch {
            setError("Unable to logout. Please try again.");
        }
    };

    const waitingCount = queue.filter(
        (token) => token.status === "waiting"
    ).length;

    const calledCount = queue.filter(
        (token) => token.status === "called"
    ).length;

    const servingCount = queue.filter(
        (token) => token.status === "serving"
    ).length;

    const selectedService = services.find(
        (service) => service._id === serviceId
    );

    if (loading) {
        return (
            <div className="staff-loading">
                Loading Staff Dashboard...
            </div>
        );
    }

    return (
        <div className="staff-dashboard">

            {/* Header */}
            <header className="staff-header">
                <div className="staff-brand">
                    <div className="staff-logo">
                        <Activity size={25} />
                    </div>

                    <div>
                        <h2>QUEueless</h2>
                        <span>STAFF WORKSPACE</span>
                    </div>
                </div>

                <div className="staff-user">
                    <NotificationCenter />

                    <div>
                        <strong>{user?.name || "Staff Member"}</strong>
                        <span>Staff</span>
                    </div>

                    <button
                        className="staff-logout"
                        onClick={handleLogout}
                    >
                        <LogOut size={17} />
                        Logout
                    </button>
                </div>
            </header>

            <main className="staff-main">

                {/* Welcome */}
<section className="staff-welcome">
    <div>
        <p className="staff-eyebrow">
            STAFF DASHBOARD
        </p>

        <h1>Queue Operations</h1>

        <p>
            Manage customers and process your service queue.
        </p>
    </div>

    <div style={{
        display: "flex",
        gap: "12px",
        flexWrap: "wrap"
    }}>
        <button
            className="staff-refresh"
            onClick={handleOpenDigitalDisplay}
            disabled={!organizationId || !serviceId}
        >
            <Monitor size={17} />
            Open Digital Display
        </button>

        <button
            className="staff-refresh"
            onClick={fetchQueue}
            disabled={refreshing}
        >
            <RefreshCw
                size={17}
                className={refreshing ? "spin" : ""}
            />
            Refresh Queue
        </button>
    </div>
</section>

                {/* Organization */}
                <section className="staff-organization">
                    <div>
                        <span>ASSIGNED ORGANIZATION</span>

                        <h2>
                            {organization?.name || "Your Organization"}
                        </h2>
                    </div>

                    <div className="staff-service-info">
                        <span>ASSIGNED SERVICE</span>

                        <h3>
                            {selectedService?.name || "Loading service..."}
                        </h3>

                        <small>Currently assigned to you</small>
                    </div>
                </section>

                {/* Alerts */}
                {error && (
                    <div className="staff-alert staff-error">
                        <AlertCircle size={18} />
                        {error}
                    </div>
                )}

                {message && (
                    <div className="staff-alert staff-success">
                        <CheckCircle size={18} />
                        {message}
                    </div>
                )}

                {/* Statistics */}
                <section className="staff-stats">

                    <div className="staff-stat">
                        <div className="stat-icon waiting-icon">
                            <Users size={22} />
                        </div>

                        <div>
                            <span>Waiting</span>
                            <h2>{waitingCount}</h2>
                        </div>
                    </div>

                    <div className="staff-stat">
                        <div className="stat-icon called-icon">
                            <PhoneCall size={22} />
                        </div>

                        <div>
                            <span>Called</span>
                            <h2>{calledCount}</h2>
                        </div>
                    </div>

                    <div className="staff-stat">
                        <div className="stat-icon serving-icon">
                            <Clock size={22} />
                        </div>

                        <div>
                            <span>Serving</span>
                            <h2>{servingCount}</h2>
                        </div>
                    </div>

                    <div className="staff-stat">
                        <div className="stat-icon total-icon">
                            <CheckCircle size={22} />
                        </div>

                        <div>
                            <span>Active Tokens</span>
                            <h2>{queue.length}</h2>
                        </div>
                    </div>

                </section>

                {/* Walk-in registration */}
                <section className="walkin-card">

                    <div className="walkin-heading">
                        <div className="walkin-icon">
                            <UserPlus size={23} />
                        </div>

                        <div>
                            <h2>Walk-in Customer Registration</h2>

                            <p>
                                Register customers who do not have a
                                smartphone or online account.
                            </p>
                        </div>
                    </div>

                    <form
                        className="walkin-form"
                        onSubmit={handleWalkInRegistration}
                    >
                        <div className="walkin-fields">

                            <div className="walkin-field">
                                <label htmlFor="walkin-name">
                                    Customer Name *
                                </label>

                                <input
                                    id="walkin-name"
                                    type="text"
                                    placeholder="Enter customer name"
                                    value={customerName}
                                    onChange={(event) =>
                                        setCustomerName(event.target.value)
                                    }
                                    minLength={2}
                                    maxLength={80}
                                    required
                                />
                            </div>

                            <div className="walkin-field">
                                <label htmlFor="walkin-phone">
                                    Mobile Number (Optional)
                                </label>

                                <input
                                    id="walkin-phone"
                                    type="tel"
                                    placeholder="Enter mobile number"
                                    value={phone}
                                    onChange={(event) =>
                                        setPhone(event.target.value)
                                    }
                                    maxLength={20}
                                />
                            </div>

                            <div className="walkin-field">
                                <label htmlFor="walkin-service">
                                    Select Service *
                                </label>

                                <select
                                    id="walkin-service"
                                    value={serviceId}
                                    onChange={(event) =>
                                        setServiceId(event.target.value)
                                    }
                                    required
                                >
                                    <option value="">
                                        Select a service
                                    </option>

                                    {services.map((service) => (
                                        <option
                                            key={service._id}
                                            value={service._id}
                                        >
                                            {service.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                        </div>

                        <button
                            type="submit"
                            className="walkin-submit"
                            disabled={
                                walkInLoading ||
                                !serviceId ||
                                !customerName.trim()
                            }
                        >
                            <UserPlus size={18} />

                            {walkInLoading
                                ? "Generating Token..."
                                : "Generate Walk-in Token"}
                        </button>
                    </form>

                    <p className="walkin-note">
                        No email, password, smartphone or customer account
                        required.
                    </p>

                    {/* Generated token display */}
                    {generatedToken && (
                        <div className="generated-token">

                            <div className="generated-token-content">
                                <p className="generated-token-label">
                                    CUSTOMER QUEUE TOKEN
                                </p>

                                <h2>{generatedToken.tokenNumber}</h2>

                                <p>
                                    Customer:{" "}
                                    <strong>
                                        {generatedToken.customerName ||
                                            "Walk-in Customer"}
                                    </strong>
                                </p>

                                <p>
                                    Queue Position:{" "}
                                    <strong>
                                        {generatedToken.queuePosition ?? "-"}
                                    </strong>
                                </p>

                                <p>
                                    Estimated Waiting Time:{" "}
                                    <strong>
                                        {generatedToken.estimatedWaitTime ?? "-"} minutes
                                    </strong>
                                </p>

                                <span className="generated-token-status">
                                    Waiting
                                </span>
                            </div>

                            <button
                                type="button"
                                className="print-token-button"
                                onClick={handlePrintToken}
                            >
                                <Printer size={18} />
                                Print Token
                            </button>

                        </div>
                    )}

                </section>

                {/* Printable receipt */}
                {generatedToken && (
                    <div className="print-token">

                        <div className="receipt-header">
                            <h1>QUEueless</h1>
                            <p>SMART DIGITAL QUEUE MANAGEMENT</p>
                            <h4>QUEUE TOKEN RECEIPT</h4>
                            <strong>
                                {organization?.name || "Service Center"}
                            </strong>
                        </div>

                        <div className="print-token-divider" />

                        <p className="receipt-label">
                            YOUR TOKEN NUMBER
                        </p>

                        <h2>{generatedToken.tokenNumber}</h2>

                        <p className="receipt-status">
                            ● WAITING
                        </p>

                        <div className="print-token-divider" />

                        <div className="receipt-details">
                            <p>
                                <span>Customer</span>
                                <strong>
                                    {generatedToken.customerName ||
                                        "Walk-in Customer"}
                                </strong>
                            </p>

                            <p>
                                <span>Service</span>
                                <strong>
                                    {selectedService?.name || "Service"}
                                </strong>
                            </p>

                            <p>
                                <span>Queue Position</span>
                                <strong>
                                    {generatedToken.queuePosition ?? "-"}
                                </strong>
                            </p>

                            <p>
                                <span>Estimated Wait</span>
                                <strong>
                                    {generatedToken.estimatedWaitTime ?? "-"} minutes
                                </strong>
                            </p>
                        </div>

                        {/* QR code for live tracking */}
                        {generatedToken.trackingUrl && (
                            <>
                                <div className="print-token-divider" />

                                <div className="receipt-qr">
                                    <QRCodeSVG
                                        value={generatedToken.trackingUrl}
                                        size={120}
                                        level="M"
                                        marginSize={2}
                                    />

                                    <p>
                                        Scan to track your live queue status
                                    </p>
                                </div>
                            </>
                        )}

                        <div className="print-token-divider" />

                        <div className="receipt-footer">
                            <p>
                                Please wait until your token is called.
                            </p>

                            <strong>
                                Thank you for choosing QUEueless!
                            </strong>

                            <small>
                                Smart Queue. Less Waiting.
                            </small>
                        </div>

                    </div>
                )}

                {/* Customer Queue */}
                <section className="staff-queue-card">

                    <div className="staff-queue-heading">
                        <div>
                            <h2>Customer Queue</h2>
                            <p>Monitor and manage active tokens.</p>
                        </div>

                        <button
                            className="call-next-button"
                            onClick={handleCallNext}
                            disabled={
                                !serviceId ||
                                waitingCount === 0 ||
                                actionLoading !== ""
                            }
                        >
                            <PhoneCall size={17} />

                            {actionLoading === "call"
                                ? "Calling..."
                                : "Call Next Customer"}
                        </button>
                    </div>

                    {!serviceId ? (
                        <div className="staff-empty">
                            No services are available for your organization.
                        </div>
                    ) : queue.length === 0 ? (
                        <div className="staff-empty">
                            <Users size={35} />
                            <h3>No active customers</h3>
                            <p>
                                There are currently no customers in this queue.
                            </p>
                        </div>
                    ) : (
                        <div className="staff-table-wrapper">

                            <table className="staff-table">

                                <thead>
                                    <tr>
                                        <th>Token</th>
                                        <th>Customer</th>
                                        <th>Position</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {queue.map((token) => (

                                        <tr key={token._id}>

                                            <td>
                                                <strong className="staff-token">
                                                    {token.tokenNumber}
                                                </strong>
                                            </td>

                                            <td>
                                                <div className="staff-customer">
                                                    <strong>
                                                        {token.customer?.name ||
                                                            token.walkInCustomer?.name ||
                                                            token.customerName ||
                                                            "Customer"}
                                                    </strong>

                                                    <span>
                                                        {token.customer?.email ||
                                                            token.walkInCustomer?.phone ||
                                                            ""}
                                                    </span>
                                                </div>
                                            </td>

                                            <td>
                                                {token.status === "waiting"
                                                    ? token.queuePosition ?? "-"
                                                    : "-"}
                                            </td>

                                            <td>
                                                <span
                                                    className={`staff-status ${token.status}`}
                                                >
                                                    {token.status}
                                                </span>
                                            </td>

                                            <td>
                                                {token.status === "called" && (
                                                    <button
                                                        className="row-action start-action"
                                                        onClick={() =>
                                                            handleStartServing(token._id)
                                                        }
                                                        disabled={actionLoading !== ""}
                                                    >
                                                        <Play size={15} />
                                                        Start
                                                    </button>
                                                )}

                                                {token.status === "serving" && (
                                                    <button
                                                        className="row-action complete-action"
                                                        onClick={() =>
                                                            handleComplete(token._id)
                                                        }
                                                        disabled={actionLoading !== ""}
                                                    >
                                                        <Check size={15} />
                                                        Complete
                                                    </button>
                                                )}

                                                {token.status === "waiting" && (
                                                    <span className="waiting-label">
                                                        In queue
                                                    </span>
                                                )}
                                            </td>

                                        </tr>
                                    ))}
                                </tbody>

                            </table>
                        </div>
                    )}

                </section>

                <footer className="staff-footer">
                    QUEueless Smart Digital Queue Management System
                </footer>

            </main>
        </div>
    );
}

export default StaffDashboard;
