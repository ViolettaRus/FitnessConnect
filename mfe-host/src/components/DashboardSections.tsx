import React from "react";

interface DashboardStat {
  label: string;
  value: string;
}

interface ProfileRow {
  label: string;
  value: React.ReactNode;
}

interface DashboardHeaderProps {
  title: string;
  greeting: string;
  avatar: string;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  title,
  greeting,
  avatar,
}) => (
  <header className="dashboard__header">
    <div>
      <h1 className="dashboard__title">{title}</h1>
      <p className="dashboard__greeting">{greeting}</p>
    </div>
    <div className="dashboard__avatar">{avatar}</div>
  </header>
);

interface DashboardStatsProps {
  stats: DashboardStat[];
}

export const DashboardStats: React.FC<DashboardStatsProps> = ({ stats }) => (
  <section className="dashboard__stats">
    {stats.map((stat) => (
      <div key={stat.label} className="stat-card">
        <span className="stat-card__value">{stat.value}</span>
        <span className="stat-card__label">{stat.label}</span>
      </div>
    ))}
  </section>
);

interface ProfileInfoSectionProps {
  rows: ProfileRow[];
}

export const ProfileInfoSection: React.FC<ProfileInfoSectionProps> = ({ rows }) => (
  <section className="dashboard__section">
    <h2 className="dashboard__section-title">Информация профиля</h2>
    <div className="profile-info">
      {rows.map((row) => (
        <div key={row.label} className="profile-info__row">
          <span className="profile-info__key">{row.label}</span>
          <span className="profile-info__value">{row.value}</span>
        </div>
      ))}
    </div>
  </section>
);
