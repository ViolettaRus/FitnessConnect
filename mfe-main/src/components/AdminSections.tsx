import React from "react";

export type TabId = "users" | "coaches" | "stats";

export interface User {
  id: string;
  name: string;
  email: string;
  role: "client" | "coach";
  status: "active" | "inactive";
  registeredAt: string;
}

export interface PlatformStat {
  label: string;
  value: string;
}

interface AdminStatsProps {
  stats: PlatformStat[];
}

export const AdminStats: React.FC<AdminStatsProps> = ({ stats }) => (
  <div className="admin-stats">
    {stats.map((stat) => (
      <div key={stat.label} className="stat-card">
        <span className="stat-card__value">{stat.value}</span>
        <span className="stat-card__label">{stat.label}</span>
      </div>
    ))}
  </div>
);

interface AdminTabsProps {
  tabs: { id: TabId; label: string }[];
  activeTab: TabId;
  onChange: (tab: TabId) => void;
}

export const AdminTabs: React.FC<AdminTabsProps> = ({
  tabs,
  activeTab,
  onChange,
}) => (
  <div className="tabs">
    {tabs.map((tab) => (
      <button
        key={tab.id}
        className={`tab-btn ${activeTab === tab.id ? "tab-btn--active" : ""}`}
        onClick={() => onChange(tab.id)}
      >
        {tab.label}
      </button>
    ))}
  </div>
);

interface UsersTableProps {
  users: User[];
}

export const UsersTable: React.FC<UsersTableProps> = ({ users }) => (
  <div className="table-wrapper">
    <table className="data-table">
      <thead>
        <tr>
          <th>Имя</th>
          <th>Email</th>
          <th>Роль</th>
          <th>Статус</th>
          <th>Регистрация</th>
          <th>Действия</th>
        </tr>
      </thead>
      <tbody>
        {users.map((user) => (
          <tr key={user.id}>
            <td className="td-name">{user.name}</td>
            <td>{user.email}</td>
            <td>
              <span className={`role-badge role-badge--${user.role}`}>
                {user.role === "client" ? "Клиент" : "Тренер"}
              </span>
            </td>
            <td>
              <span
                className={`status-dot ${
                  user.status === "active"
                    ? "status-dot--active"
                    : "status-dot--inactive"
                }`}
              >
                {user.status === "active" ? "Активен" : "Неактивен"}
              </span>
            </td>
            <td>{user.registeredAt}</td>
            <td>
              <div className="row-actions">
                <button className="btn btn--ghost btn--xs">Ред.</button>
                <button className="btn btn--danger btn--xs">Удал.</button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

interface UsersPanelProps {
  users: User[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export const UsersPanel: React.FC<UsersPanelProps> = ({
  users,
  searchQuery,
  onSearchChange,
}) => (
  <>
    <div className="table-toolbar">
      <input
        type="search"
        placeholder="Поиск по имени или email..."
        value={searchQuery}
        onChange={(event) => onSearchChange(event.target.value)}
        className="search-input"
      />
    </div>
    <UsersTable users={users} />
  </>
);

export const StatsPanel: React.FC = () => (
  <div className="stats-content">
    <div className="chart-placeholder">График регистраций по месяцам</div>
    <div className="chart-placeholder">График активности пользователей</div>
  </div>
);
