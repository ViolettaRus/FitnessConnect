import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ClientGrid } from "../components/ClientCards";
import { api, errorMessage } from "../../../shared/api";
import type { Client } from "../../../shared/api";

const CoachPage: React.FC<{ chatOnly?: boolean }> = ({ chatOnly }) => {
  const [clients, setClients] = useState<Client[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    api<Client[]>("/clients", { signal: controller.signal }).then(setClients)
      .catch((failure) => { if (!controller.signal.aborted) setError(errorMessage(failure)); });
    return () => controller.abort();
  }, []);

  return (
    <div className="page">
      <div className="page__header">
        <h1 className="page__title">{chatOnly ? "Чаты" : "Мои клиенты"}</h1>
        {!chatOnly && <Link to="/coach/add" className="btn btn--primary btn--sm">
          + Добавить клиента
        </Link>}
      </div>

      {error ? <p role="alert">{error}</p> : clients ? (
        clients.length ? <ClientGrid clients={clients} chatOnly={chatOnly} /> : <p>Клиентов пока нет</p>
      ) : <p role="status">Загрузка…</p>}
    </div>
  );
};

export default CoachPage;
