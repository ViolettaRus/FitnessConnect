import React from "react";

import { displayDate } from "../../../shared/api";
import type { Client, Plan } from "../../../shared/api";

interface ClientSelectorProps {
  clients: Client[];
  selectedClient: string;
  onSelectClient: (id: string) => void;
}

export const ClientSelector: React.FC<ClientSelectorProps> = ({
  clients,
  selectedClient,
  onSelectClient,
}) => (
  <div className="form-card">
    <h2 className="form-card__title">Выбор клиента</h2>
    <div className="client-select-grid">
      {clients.map((client) => (
        <button
          key={client.id}
          type="button"
          aria-pressed={selectedClient === client.id}
          className={`client-select-card ${
            selectedClient === client.id ? "client-select-card--selected" : ""
          }`}
          onClick={() => onSelectClient(client.id)}
        >
          <span className="client-select-card__avatar">{client.avatar}</span>
          <span className="client-select-card__name">{client.name}</span>
        </button>
      ))}
    </div>
  </div>
);

interface PlanSelectorProps {
  plans: Plan[];
  selectedPlan: string;
  onSelectPlan: (id: string) => void;
}

export const PlanSelector: React.FC<PlanSelectorProps> = ({
  plans,
  selectedPlan,
  onSelectPlan,
}) => (
  <div className="form-card">
    <h2 className="form-card__title">Выбор плана питания</h2>
    <div className="plan-select-list">
      {plans.map((plan) => (
        <label key={plan.id} className="plan-select-item">
          <input
            type="radio"
            name="plan"
            value={plan.id}
            checked={selectedPlan === plan.id}
            onChange={() => onSelectPlan(plan.id)}
            className="plan-select-item__radio"
          />
          <div className="plan-select-item__info">
            <span className="plan-select-item__name">{plan.name}</span>
            <span className="plan-select-item__meta">
              {plan.targetCalories} ккал/день · {displayDate(plan.date)}
            </span>
          </div>
        </label>
      ))}
    </div>
  </div>
);

interface PlanPeriodFormProps {
  startDate: string;
  endDate: string;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
}

export const PlanPeriodForm: React.FC<PlanPeriodFormProps> = ({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
}) => (
  <div className="form-card">
    <h2 className="form-card__title">Период действия плана</h2>
    <div className="form__row">
      <div className="form__group">
        <label className="form__label" htmlFor="assignment-start">Дата начала</label>
        <input
          id="assignment-start"
          type="date"
          value={startDate}
          onChange={(event) => onStartDateChange(event.target.value)}
          className="form__input"
          required
        />
      </div>
      <div className="form__group">
        <label className="form__label" htmlFor="assignment-end">Дата окончания</label>
        <input
          id="assignment-end"
          type="date"
          min={startDate || undefined}
          value={endDate}
          onChange={(event) => onEndDateChange(event.target.value)}
          className="form__input"
        />
      </div>
    </div>
  </div>
);
