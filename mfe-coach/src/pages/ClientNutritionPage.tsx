import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, clientPath, displayDate, errorMessage } from "../../../shared/api";
import type { Assignment } from "../../../shared/api";

const ClientNutritionPage: React.FC = () => {
  const { clientId = "" } = useParams();
  const [plans, setPlans] = useState<Assignment[]>();
  const [error, setError] = useState("");
  const path = clientPath(clientId);

  useEffect(() => {
    const controller = new AbortController();
    api<Assignment[]>(`${path}/assignments`, { signal: controller.signal }).then(setPlans)
      .catch((failure) => { if (!controller.signal.aborted) setError(errorMessage(failure)); });
    return () => controller.abort();
  }, [path]);

  return (
    <div className="page">
      <div className="page__header">
        <Link className="btn-back" to={`/client/${clientId}`}>← К профилю</Link>
        <h1>Питание клиента</h1>
        {plans && <Link className="btn btn--primary" to={`/plans/assign/${clientId}`}>Назначить план</Link>}
      </div>
      {error && <p role="alert">{error}</p>}
      {!plans && !error && <p role="status">Загрузка…</p>}
      {plans?.length === 0 && <p>Назначений пока нет</p>}
      {plans?.map(({ id, plan, startDate, endDate }) => (
        <section key={id} className="section">
          <h2>{plan.name}</h2>
          <p>{displayDate(startDate)}–{displayDate(endDate)} · {plan.targetCalories} ккал</p>
        </section>
      ))}
    </div>
  );
};

export default ClientNutritionPage;
