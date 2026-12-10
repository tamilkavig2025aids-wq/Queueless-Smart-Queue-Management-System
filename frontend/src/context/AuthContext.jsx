import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import API from "../services/api";

const AuthContext = createContext(null);
const SOCKET_URL = API.defaults.baseURL.replace(/\/api\/?$/, "");

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [socket, setSocket] = useState(null);

    const fetchProfile = async () => {
        const response = await API.get("/auth/profile");
        setUser(response.data.user);
        return response.data.user;
    };

    useEffect(() => {
        const checkAuth = async () => {
            try { await fetchProfile(); } catch { setUser(null); }
            finally { setLoading(false); }
        };
        checkAuth();
    }, []);

    useEffect(() => {
        if (!user) {
            socket?.disconnect();
            setSocket(null);
            return undefined;
        }
        const connection = io(SOCKET_URL, {
            withCredentials: true,
            transports: ["websocket", "polling"],
            reconnection: true,
            reconnectionAttempts: 5
        });
        setSocket(connection);
        return () => {
            connection.disconnect();
            setSocket(null);
        };
    }, [user?._id, user?.id]);

    const login = async (email, password) => {
        await API.post("/auth/login", { email, password });
        await fetchProfile();
        return { success: true };
    };

    const register = async (name, email, password) => {
        await API.post("/auth/register", { name, email, password });
        await fetchProfile();
        return { success: true };
    };

    const logout = async () => {
        try { await API.post("/auth/logout"); }
        finally {
            socket?.disconnect();
            setSocket(null);
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, socket }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth must be used inside AuthProvider");
    return context;
};
