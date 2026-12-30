import React, { useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { clearAuthSession, UserRole } from "../shared/auth";
import { selectAuthSession, signOut } from "../store/authSlice";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { errorMessage } from "../../../shared/api";
import "./Sidebar.css";

interface NavItem {
  path: string;
  label: string;
  roles?: UserRole[];
}

const navItems: NavItem[] = [
  { path: "/home", label: "Главная", roles: ["client"] },
  { path: "/me", label: "Личный кабинет", roles: ["client"] },
  { path: "/me/nutrition", label: "Питание", roles: ["client"] },
  { path: "/me/progress", label: "Прогресс", roles: ["client"] },
  { path: "/reports", label: "Все отчёты", roles: ["client"] },
  { path: "/me/trainer", label: "Чат", roles: ["client"] },
  { path: "/admin", label: "Профиль тренера", roles: ["coach"] },
  { path: "/coach", label: "Клиенты", roles: ["coach"] },
  { path: "/chat", label: "Чат", roles: ["coach"] },
  { path: "/plans", label: "Планы питания", roles: ["coach"] },
];

const Sidebar: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const session = useAppSelector(selectAuthSession);
  const visibleNavItems = navItems.filter(
    (item) => !item.roles || (session && item.roles.includes(session.role))
  );

  const handleLogout = async () => {
    setLoggingOut(true);
    setLogoutError("");
    try {
      await clearAuthSession();
      dispatch(signOut());
      navigate("/login", { replace: true });
    } catch (error) {
      setLogoutError(errorMessage(error));
    } finally {
      setLoggingOut(false);
    }
  };

  const isNavItemActive = (path: string) => {
    if (path === "/me") return location.pathname === "/me";
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  return (
    <aside className={`sidebar ${collapsed ? "sidebar--collapsed" : ""}`}>
      <div className="sidebar__header">
        {!collapsed && (
          <div className="sidebar__logo">
            <span className="sidebar__logo-icon">Fit</span>
            <span className="sidebar__logo-text">FitnessConnect</span>
          </div>
        )}
        <button
          className="sidebar__toggle"
          onClick={() => setCollapsed(!collapsed)}
          aria-label="Переключить боковую панель"
        >
          {collapsed ? "→" : "←"}
        </button>
      </div>

      <nav className="sidebar__nav">
        {visibleNavItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={`sidebar__link ${
              isNavItemActive(item.path) ? "sidebar__link--active" : ""
            }`}
            title={collapsed ? item.label : undefined}
          >
            {!collapsed && (
              <span className="sidebar__link-label">{item.label}</span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar__footer">
        <button className="sidebar__logout" aria-label="Выйти" onClick={handleLogout} disabled={loggingOut}>
          {!collapsed && <span>Выйти</span>}
        </button>
        {logoutError && <p role="alert">{logoutError}</p>}
      </div>
    </aside>
  );
};

export default Sidebar;
