
import { useEffect, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import API from "../services/api";
import socket from "../services/socket";

function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchNotifications = async () => {
    try {
      setLoading(true);

      // Admin notifications endpoint will be added in backend next.
      const response = await API.get("/notifications/admin");

      setNotifications(response.data.data || []);
      setUnreadCount(response.data.unreadCount || 0);
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();

    const handleNewNotification = () => {
      fetchNotifications();
    };

    socket.on("notification:new", handleNewNotification);

    return () => {
      socket.off("notification:new", handleNewNotification);
    };
  }, []);

  const markAsRead = async (id) => {
    try {
      await API.patch(`/notifications/${id}/read`);
      fetchNotifications();
    } catch (error) {
      console.error("Unable to mark notification as read:", error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await API.patch("/notifications/admin/read-all");
      fetchNotifications();
    } catch (error) {
      console.error("Unable to mark all as read:", error);
    }
  };

  return (
    <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6 lg:min-h-20 lg:px-8">
      <div className="min-w-0">
        <h2 className="truncate text-lg font-semibold text-slate-800 sm:text-xl">
          Overview
        </h2>
        <p className="hidden text-sm text-slate-500 sm:block">
          Welcome to Prowider Management System
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setIsOpen((prev) => !prev)}
            className="relative flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100"
            aria-label="Notifications"
          >
            <Bell size={21} />

            {unreadCount > 0 && (
              <span className="absolute right-0 top-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-semibold text-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>

          {isOpen && (
            <div className="absolute right-0 top-12 z-50 w-[min(340px,calc(100vw-2rem))] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl sm:w-96">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <div>
                  <h3 className="font-semibold text-slate-800">
                    Notifications
                  </h3>
                  <p className="text-xs text-slate-500">
                    {unreadCount} unread notifications
                  </p>
                </div>

                <button
                  onClick={markAllAsRead}
                  disabled={unreadCount === 0}
                  className="flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 disabled:opacity-40"
                >
                  <CheckCheck size={15} />
                  Mark all read
                </button>
              </div>

              <div className="max-h-96 overflow-y-auto">
                {loading ? (
                  <p className="p-6 text-center text-sm text-slate-500">
                    Loading notifications...
                  </p>
                ) : notifications.length === 0 ? (
                  <p className="p-6 text-center text-sm text-slate-500">
                    No notifications yet.
                  </p>
                ) : (
                  notifications.map((notification) => (
                    <button
                      key={notification._id}
                      onClick={() => markAsRead(notification._id)}
                      className={`w-full border-b border-slate-100 px-4 py-3 text-left transition hover:bg-slate-50 ${
                        !notification.isRead ? "bg-blue-50/60" : ""
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-500" />

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-slate-800">
                            {notification.title}
                          </p>
                          <p className="mt-1 text-xs leading-5 text-slate-600">
                            {notification.message}
                          </p>
                          <p className="mt-2 text-[11px] text-slate-400">
                            {new Date(notification.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Admin Profile */}
        <div className="flex items-center gap-2 border-l border-slate-200 pl-3 sm:gap-3 sm:pl-5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700 sm:h-10 sm:w-10">
            A
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-slate-800">Admin</p>
            <p className="text-xs text-slate-500">Administrator</p>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
