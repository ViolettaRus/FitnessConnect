import React from "react";
import { Link } from "react-router-dom";

import type { Client } from "../../../shared/api";

interface StatusBadgeProps {
  status: Client["status"];
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => (
  <span
    className={`status-badge ${
      status === "active" ? "status-badge--active" : "status-badge--inactive"
    }`}
  >
    {status === "active" ? "Активен" : "Неактивен"}
  </span>
);

interface ClientCardProps {
  client: Client;
  chatOnly?: boolean;
}

export const ClientCard: React.FC<ClientCardProps> = ({ client, chatOnly }) => (
  <div className="client-card">
    <div className="client-card__top">
      <div className="client-card__avatar">{client.avatar}</div>
      <div className="client-card__info">
        <h3 className="client-card__name">{client.name}</h3>
        <span className="client-card__goal">{client.goal}</span>
      </div>
      <StatusBadge status={client.status} />
    </div>

    <div className="client-card__session">
      <span className="client-card__session-label">Следующая тренировка</span>
      <span className="client-card__session-value">{client.nextSession}</span>
    </div>

    <div className="client-card__actions">
      {!chatOnly && <Link to={`/client/${client.id}`} className="btn btn--ghost btn--sm">
        Профиль
      </Link>}
      <Link to={`/chat/${client.id}`} className="btn btn--primary btn--sm">
        Чат
      </Link>
    </div>
  </div>
);

interface ClientGridProps {
  clients: Client[];
  chatOnly?: boolean;
}

export const ClientGrid: React.FC<ClientGridProps> = ({ clients, chatOnly }) => (
  <div className="client-grid">
    {clients.map((client) => (
      <ClientCard key={client.id} client={client} chatOnly={chatOnly} />
    ))}
  </div>
);
