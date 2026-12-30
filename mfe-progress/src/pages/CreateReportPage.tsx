import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, errorMessage } from "../../../shared/api";

const emptyReportForm = {
  title: "",
  type: "Недельный",
  dateFrom: "",
  dateTo: "",
};

const CreateReportPage: React.FC = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyReportForm);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm({ ...form, [event.target.name]: event.target.value });
    setError("");
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!form.title.trim() || !form.dateFrom || !form.dateTo) {
      setError("Заполните название и период отчёта");
      return;
    }

    if (form.dateFrom > form.dateTo) {
      setError("Конец периода не может быть раньше начала");
      return;
    }
    if (pending) return;
    setPending(true);
    setError("");
    try {
      const { id } = await api<{ id: string }>("/reports", { body: form });
      navigate(`/reports/${id}`);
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
        <h1 className="page__title">Создать отчёт</h1>
      </div>

      <div className="form-card">
        <form className="form" onSubmit={handleSubmit}>
          {error && <div className="auth-form__error" role="alert">{error}</div>}

          <div className="form__row">
            <div className="form__group form__group--wide">
              <label className="form__label" htmlFor="report-title">Название отчёта</label>
              <input
                id="report-title"
                className="form__input"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Например, Отчёт за май 2026"
              />
            </div>
            <div className="form__group">
              <label className="form__label" htmlFor="report-type">Тип отчёта</label>
              <select
                id="report-type"
                className="form__input form__input--select"
                name="type"
                value={form.type}
                onChange={handleChange}
              >
                <option>Недельный</option>
                <option>Месячный</option>
                <option>Индивидуальный</option>
              </select>
            </div>
          </div>

          <div className="form__row">
            <div className="form__group">
              <label className="form__label" htmlFor="report-from">Начало периода</label>
              <input
                id="report-from"
                className="form__input"
                type="date"
                name="dateFrom"
                value={form.dateFrom}
                onChange={handleChange}
              />
            </div>
            <div className="form__group">
              <label className="form__label" htmlFor="report-to">Конец периода</label>
              <input
                id="report-to"
                className="form__input"
                type="date"
                min={form.dateFrom || undefined}
                name="dateTo"
                value={form.dateTo}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form__actions">
            <button type="button" className="btn btn--ghost" onClick={() => navigate(-1)}>
              Отмена
            </button>
            <button type="submit" className="btn btn--primary" disabled={pending}>
              Создать
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateReportPage;
