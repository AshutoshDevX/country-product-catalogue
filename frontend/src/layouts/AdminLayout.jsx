
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function AdminLayout({
    children,
    activeSection = "dashboard",
    onSectionChange
}) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const isSuperAdmin = user?.role === "SUPER_ADMIN";

    const menuItems = [
        {
            id: "dashboard",
            label: "Dashboard",
            icon: "▦"
        },
        ...(isSuperAdmin
            ? [
                {
                    id: "products",
                    label: "Products",
                    icon: "◫"
                },
                {
                    id: "approvals",
                    label: "Approvals",
                    icon: "◷"
                }
            ]
            : [
                {
                    id: "requests",
                    label: "My Requests",
                    icon: "◷"
                }
            ])
    ];

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <div className="admin-layout">
            <aside className="sidebar">
                <div className="sidebar-brand">
                    <div className="brand-icon">PC</div>
                    <div>
                        <h2>ProductHub</h2>
                        <span>Catalogue Management</span>
                    </div>
                </div>

                <div className="sidebar-section-label">
                    MENU
                </div>

                <nav className="sidebar-nav">
                    {menuItems.map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => onSectionChange?.(item.id)}
                            className={`sidebar-link ${
                                activeSection === item.id ? "active" : ""
                            }`}
                        >
                            <span>{item.icon}</span>
                            {item.label}
                        </button>
                    ))}
                </nav>

                <div className="sidebar-bottom">
                    <div className="user-info">
                        <div className="user-avatar">
                            {user?.email?.charAt(0).toUpperCase()}
                        </div>

                        <div className="user-details">
                            <strong>{user?.email}</strong>
                            <span>
                                {isSuperAdmin
                                    ? "Super Admin"
                                    : "Country Admin"}
                            </span>
                        </div>
                    </div>

                    <button
                        className="logout-button"
                        onClick={handleLogout}
                    >
                        ↪ Logout
                    </button>
                </div>
            </aside>

            <main className="admin-main">
                <header className="topbar">
                    <div>
                        <h3>
                            {isSuperAdmin
                                ? "Administration"
                                : "Country Administration"}
                        </h3>
                        <p>Manage your product catalogue</p>
                    </div>

                    <div className="topbar-right">
                        <span className="role-badge">
                            {isSuperAdmin
                                ? "SUPER ADMIN"
                                : "COUNTRY ADMIN"}
                        </span>

                        {!isSuperAdmin && user?.country_name && (
                            <span className="country-badge">
                                {user.country_name}
                            </span>
                        )}
                    </div>
                </header>

                <div className="admin-content">
                    {children}
                </div>
            </main>
        </div>
    );
}

export default AdminLayout;
