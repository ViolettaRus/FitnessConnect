import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, displayDate, errorMessage } from "../../../shared/api";
import type { Client } from "../../../shared/api";

const emptyClientForm = {
  name: "",
  goal: "",
  nextSessionDate: "",
  nextSessionTime: "",
  status: "active" as Client["status"],
};

const formatSession = (date: string, time: string) => {
  if (!date) return "—";

  const formattedDate = displayDate(date);
  return time ? `${formattedDate}, ${time}` : formattedDate;
};

const AddClientPage: React.FC = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyClientForm);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [created, setCreated] = useState<{ id: string; invitation: string }>();

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [event.target.name]: event.target.value });
    setError("");
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!form.name.trim() || !form.goal.trim()) {
      setError("Укажите имя клиента и цель");
      return;
    }

    setPending(true);
    setError("");
    try {
      setCreated(await api("/clients", { body: {
        name: form.name, goal: form.goal, status: form.status,
        nextSession: formatSession(form.nextSessionDate, form.nextSessionTime),
      } }));
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setPending(false);
    }
  };

  if (created) return (
    <div className="page">
      <h1>Клиент добавлен</h1>
      <p>Передайте клиенту одноразовый код для регистрации:</p>
      <code>{created.invitation}</code>
      <p><Link to={`/client/${created.id}`}>Открыть профиль клиента</Link></p>
    </div>
  );

  return (
    <div className="page">
      <div className="page__header">
        <button className="btn-back" onClick={() => navigate(-1)}>
          &larr; Назад
        </button>
        <h1 className="page__title">Добавить клиента</h1>
      </div>

      <div className="form-card">
        <form className="form" onSubmit={handleSubmit}>
          {error && <div className="auth-form__error" role="alert">{error}</div>}

          <div className="form__row">
            <label className="form__group form__group--wide">
              <span className="form__label">Имя клиента</span>
              <input
                className="form__input"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Например, Анна Сергеева"
              />
            </label>
            <label className="form__group form__group--wide">
              <span className="form__label">Цель</span>
              <input
                className="form__input"
                name="goal"
                value={form.goal}
                onChange={handleChange}
                placeholder="Например, набор массы"
              />
            </label>
          </div>

          <div className="form__row">
            <label className="form__group">
              <span className="form__label">Дата тренировки</span>
              <input
                className="form__input"
                type="date"
                name="nextSessionDate"
                value={form.nextSessionDate}
                onChange={handleChange}
              />
            </label>
            <label className="form__group">
              <span className="form__label">Время</span>
              <input
                className="form__input"
                type="time"
                name="nextSessionTime"
                value={form.nextSessionTime}
                onChange={handleChange}
              />
            </label>
            <label className="form__group">
              <span className="form__label">Статус</span>
              <select
                className="form__input form__input--select"
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <option value="active">Активен</option>
                <option value="inactive">Неактивен</option>
              </select>
            </label>
          </div>

          <div className="form__actions">
            <button type="button" className="btn btn--ghost" onClick={() => navigate(-1)}>
              Отмена
            </button>
            <button type="submit" className="btn btn--primary" disabled={pending}>
              Добавить клиента
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddClientPage;
