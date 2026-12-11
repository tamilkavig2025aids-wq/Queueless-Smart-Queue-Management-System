
import { useEffect, useState } from "react";
import "./QueueDisplay.css";

const API_BASE =
    import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

function QueueDisplay() {
    const [display, setDisplay] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [lastUpdated, setLastUpdated] = useState(null);

    const pathParts = window.location.pathname.split("/");
    const organizationId = pathParts[2];
    const serviceId = pathParts[3];

    useEffect(() => {
        if (!organizationId || !serviceId) {
            setError("Invalid display URL. Organization or service ID is missing.");
            setLoading(false);
            return;
        }

        let isMounted = true;

        const fetchDisplay = async () => {
            try {
                const response = await fetch(
                    `${API_BASE}/queue/display/${organizationId}/${serviceId}`
                );

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(data.message || "Unable to load queue.");
                }

                if (isMounted) {
                    setDisplay(data.display);
                    setError("");
                    setLastUpdated(new Date());
                }
            } catch (err) {
                if (isMounted) {
                    setError(err.message || "Unable to connect to the server.");
                }
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        fetchDisplay();

        const interval = setInterval(fetchDisplay, 5000);

        return () => {
            isMounted = false;
            clearInterval(interval);
        };
    }, [organizationId, serviceId]);

    const handleFullscreen = async () => {
        try {
            if (!document.fullscreenElement) {
                await document.documentElement.requestFullscreen();
            } else {
                await document.exitFullscreen();
            }
        } catch {
            setError("Fullscreen mode is not available in this browser.");
        }
    };

    if (loading) {
        return (
            <div className="display-message">
                <h2>QUEueless</h2>
                <p>Loading live queue display...</p>
            </div>
        );
    }

    if (error && !display) {
        return (
            <div className="display-message">
                <h2>QUEueless</h2>
                <p className="display-error">{error}</p>
                <button onClick={() => window.location.reload()}>
                    Try Again
                </button>
            </div>
        );
    }

    if (!display) return null;

    return (
        <div className="queue-display">
            <header className="display-header">
                <div>
                    <h1>QUEueless</h1>
                    <p>{display.organizationName}</p>
                </div>

                <div className="display-header-right">
                    <span className="live-indicator">LIVE QUEUE</span>
                    <button onClick={handleFullscreen}>
                        Full Screen
                    </button>
                </div>
            </header>

            <div className="display-service">
                {display.serviceName}
            </div>

            <main className="display-main">
                <section className="serving-card">
                    <p className="display-label">NOW SERVING</p>

                    <h2>
                        {display.currentServing?.tokenNumber || "--"}
                    </h2>

                    <p>
                        {display.currentServing?.counterName
                            ? `Proceed to ${display.currentServing.counterName}`
                            : "Please wait for your turn"}
                    </p>
                </section>

                <section className="called-card">
                    <p className="display-label">PLEASE PROCEED</p>

                    <h2>
                        {display.calledToken?.tokenNumber || "--"}
                    </h2>

                    <p>
                        {display.calledToken?.counterName
                            ? `Go to ${display.calledToken.counterName}`
                            : "No token currently called"}
                    </p>
                </section>

                <section className="next-card">
                    <h2>UP NEXT</h2>

                    {display.nextTokens.length > 0 ? (
                        <div className="next-token-list">
                            {display.nextTokens.map((token) => (
                                <div
                                    className="next-token-item"
                                    key={token.tokenNumber}
                                >
                                    <div>
                                        <strong>{token.tokenNumber}</strong>
                                        <span>
                                            Position {token.queuePosition}
                                        </span>
                                    </div>

                                    <span className="wait-time">
                                        {token.estimatedWaitTime} min
                                    </span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="no-next-tokens">
                            No customers waiting
                        </p>
                    )}
                </section>
            </main>

            <footer className="display-footer">
                <div>
                    <strong>{display.waitingCount}</strong>
                    <span>Customers Waiting</span>
                </div>

                <div>
                    <strong>{display.averageServiceTime} min</strong>
                    <span>Average Service Time</span>
                </div>

                <div>
                    <strong>
                        {lastUpdated
                            ? lastUpdated.toLocaleTimeString()
                            : "--"}
                    </strong>
                    <span>Last Updated</span>
                </div>
            </footer>
        </div>
    );
}

export default QueueDisplay;
