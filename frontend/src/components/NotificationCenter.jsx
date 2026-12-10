import { useCallback, useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';

function NotificationCenter() {
    const { socket } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [open, setOpen] = useState(false);
    const unreadCount = notifications.filter((item) => !item.isRead).length;

    const loadNotifications = useCallback(async () => {
        try {
            const response = await API.get('/notifications');
            setNotifications(response.data.notifications || []);
        } catch {
            // The dashboard remains usable if notification history is unavailable.
        }
    }, []);

    useEffect(() => { loadNotifications(); }, [loadNotifications]);

    useEffect(() => {
        if (!socket) return undefined;
        const addNotification = (notification) => {
            setNotifications((current) => [notification, ...current].slice(0, 50));
        };
        socket.on('notification:new', addNotification);
        return () => socket.off('notification:new', addNotification);
    }, [socket]);

    const markRead = async (notification) => {
        if (notification.isRead) return;
        try {
            await API.patch(`/notifications/${notification._id}/read`);
            setNotifications((current) => current.map((item) => item._id === notification._id ? { ...item, isRead: true } : item));
        } catch { /* Keep the notification visible if the request fails. */ }
    };

    return (
        <div className="ql-notification-wrap">
            <button type="button" className="ql-notification-button" onClick={() => setOpen((value) => !value)} aria-label="Open notifications">
                <Bell size={19} />
                {unreadCount > 0 && <span className="ql-notification-count">{unreadCount > 9 ? '9+' : unreadCount}</span>}
            </button>
            {open && (
                <div className="ql-notification-panel">
                    <div className="ql-notification-heading"><strong>Notifications</strong><span>{unreadCount} unread</span></div>
                    {notifications.length === 0 ? <p className="ql-notification-empty">You are all caught up.</p> : notifications.map((item) => (
                        <button type="button" className={`ql-notification-item ${item.isRead ? '' : 'unread'}`} key={item._id} onClick={() => markRead(item)}>
                            <strong>{item.title}</strong>
                            <span>{item.message}</span>
                            <small>{new Date(item.createdAt).toLocaleString()}</small>
                        </button>
                    ))}
                    {notifications.length > 0 && <button type="button" className="ql-notification-refresh" onClick={loadNotifications}><CheckCheck size={14} /> Refresh notifications</button>}
                </div>
            )}
        </div>
    );
}

export default NotificationCenter;
