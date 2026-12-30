import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api, errorMessage, localDate } from "../../../shared/api";
import type { Client, Plan } from "../../../shared/api";
import {
  ClientSelector,
  PlanPeriodForm,
  PlanSelector,
} from "../components/AssignPlanSections";

const AssignPlanPage: React.FC = () => {
  const { clientId } = useParams<{ clientId: string }>();
  const navigate = useNavigate();
  const [selectedClient, setSelectedClient] = useState(clientId || "");
  const [selectedPlan, setSelectedPlan] = useState("");
  const [startDate, setStartDate] = useState(localDate);
  const [endDate, setEndDate] = useState(localDate);
  const [clients, setClients] = useState<Client[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [pending, setPending] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };
    Promise.all([api<Client[]>("/clients", options), api<Plan[]>("/plans", options)]).then(([foundClients, foundPlans]) => {
      setClients(foundClients);
      setPlans(foundPlans);
      setLoaded(true);
    }).catch((failure) => { if (!controller.signal.aborted) setError(errorMessage(failure)); });
    return () => controller.abort();
  }, []);

  const canAssign = clients.some((client) => client.id === selectedClient) &&
    plans.some((plan) => plan.id === selectedPlan) && Boolean(startDate && endDate && startDate <= endDate);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canAssign || pending) return;
    setPending(true);
    setError("");
    try {
      await api("/assignments", { body: { clientId: selectedClient, planId: selectedPlan, startDate, endDate } });
      navigate(`/client/${selectedClient}/nutrition`);
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="page">
      <div className="page__header">
        <button className="btn-back" onClick={() => navigate(-1)}>
          &larr; Назад
        </button>
        <h1 className="page__title">Добавить план питания клиенту</h1>
      </div>

      <form className="create-plan-form" onSubmit={handleSubmit}>
        {error && <p role="alert">{error}</p>}
        {!loaded && !error && <p role="status">Загрузка…</p>}
        {loaded && (!clients.length || !plans.length) && <p>Для назначения нужен хотя бы один клиент и один план.</p>}
        <ClientSelector
          clients={clients}
          selectedClient={selectedClient}
          onSelectClient={setSelectedClient}
        />
        <PlanSelector
          plans={plans}
          selectedPlan={selectedPlan}
          onSelectPlan={setSelectedPlan}
        />
        <PlanPeriodForm
          startDate={startDate}
          endDate={endDate}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
        />

        <div className="form__actions form__actions--bottom">
          <button type="button" className="btn btn--ghost" onClick={() => navigate(-1)}>
            Отмена
          </button>
          <button
            type="submit"
            className="btn btn--primary"
            disabled={!canAssign || pending}
          >
            Назначить план
          </button>
        </div>
      </form>
    </div>
  );
};

export default AssignPlanPage;
