import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api, errorMessage, localDate } from "../../../shared/api";

const emptyMealForm = {
  name: "",
  calories: "",
  protein: "",
  fat: "",
  carbs: "",
  time: "",
};

const AddMealPage: React.FC = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [form, setForm] = useState(() => ({ ...emptyMealForm, date: params.get("date") || localDate() }));
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [event.target.name]: event.target.value });
    setError("");
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (pending) return;
    if (!form.name.trim() || !form.time || !form.date) {
      setError("Укажите название, дату и время приёма пищи");
      return;
    }

    const newMeal = {
      date: form.date,
      name: form.name.trim(),
      calories: Number(form.calories) || 0,
      protein: Number(form.protein) || 0,
      fat: Number(form.fat) || 0,
      carbs: Number(form.carbs) || 0,
      time: form.time,
    };

    setPending(true);
    setError("");
    try {
      await api("/meals", { body: newMeal });
      navigate(`/me/nutrition?date=${form.date}`);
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
        <h1 className="page__title">Добавить приём пищи</h1>
      </div>

      <div className="form-card">
        <form className="form" onSubmit={handleSubmit}>
          {error && <div className="auth-form__error" role="alert">{error}</div>}
          <div className="form__row">
            <label className="form__group">
              <span className="form__label">Дата</span>
              <input className="form__input" type="date" name="date" required value={form.date} onChange={handleChange} />
            </label>
            <div className="form__group form__group--wide">
              <label className="form__label" htmlFor="meal-name">Название</label>
              <input
                id="meal-name"
                className="form__input"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Например, творог с ягодами"
              />
            </div>
            <div className="form__group">
              <label className="form__label" htmlFor="meal-time">Время</label>
              <input
                id="meal-time"
                className="form__input"
                type="time"
                name="time"
                value={form.time}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form__row">
            {[
              { name: "calories", label: "Калории", placeholder: "250" },
              { name: "protein", label: "Белки, г", placeholder: "20" },
              { name: "fat", label: "Жиры, г", placeholder: "8" },
              { name: "carbs", label: "Углеводы, г", placeholder: "24" },
            ].map((field) => (
              <div key={field.name} className="form__group">
                <label className="form__label" htmlFor={`meal-${field.name}`}>{field.label}</label>
                <input
                  id={`meal-${field.name}`}
                  className="form__input"
                  type="number"
                  min="0"
                  step="any"
                  name={field.name}
                  value={form[field.name as keyof typeof form]}
                  onChange={handleChange}
                  placeholder={field.placeholder}
                />
              </div>
            ))}
          </div>

          <div className="form__actions">
            <button type="button" className="btn btn--ghost" onClick={() => navigate(-1)}>
              Отмена
            </button>
            <button type="submit" className="btn btn--primary" disabled={pending}>
              Добавить приём пищи
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddMealPage;
