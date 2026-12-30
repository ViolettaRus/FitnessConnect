import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api, displayDate, errorMessage, localDate } from "../../../shared/api";
import type { Plan } from "../../../shared/api";

interface Category {
  id: string;
  name: string;
}

export default function PlansViewPage() {
  const [params, setParams] = useSearchParams();
  const date = params.get("date") ?? localDate();
  const [plans, setPlans] = useState<Plan[]>();
  const [categories, setCategories] = useState<Category[]>([]);
  const [newCategory, setNewCategory] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };
    Promise.all([api<Plan[]>("/plans", options), api<Category[]>("/categories", options)])
      .then(([foundPlans, foundCategories]) => {
        setPlans(foundPlans);
        setCategories(foundCategories);
      }).catch((failure) => { if (!controller.signal.aborted) setError(errorMessage(failure)); });
    return () => controller.abort();
  }, []);

  const addCategory = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!newCategory.trim() || pending) return;
    setPending(true);
    setError("");
    try {
      const category = await api<Category>("/categories", { body: { name: newCategory } });
      setCategories((previous) => [category, ...previous]);
      setNewCategory("");
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setPending(false);
    }
  };

  const dayPlans = plans?.filter((plan) => !date || plan.date === date);

  return (
    <div className="page">
      <div className="page__header">
        <h1 className="page__title">База программ питания</h1>
        <div className="page__header-actions">
          <Link className="btn btn--primary" to="/plans/create">+ Создать план на день</Link>
          <Link className="btn btn--ghost" to="/plans/assign">Назначить клиенту</Link>
        </div>
      </div>
      {error && <p role="alert">{error}</p>}
      <section className="section">
        <h2 className="section__title">Категории питания</h2>
        <form className="section__header plans-toolbar" onSubmit={addCategory}>
          <label className="form__group">
            <span className="form__label">Название группы</span>
            <input className="form__input" value={newCategory} onChange={(event) => setNewCategory(event.target.value)} />
          </label>
          <button className="btn btn--primary" disabled={!plans || pending || !newCategory.trim()}>Добавить категорию</button>
        </form>
        <div className="nutrition-category-grid">
          {categories.map((category) => (
            <article key={category.id} className="nutrition-category-card"><h3>{category.name}</h3></article>
          ))}
        </div>
        {plans && !categories.length && <p>Категорий пока нет.</p>}
      </section>
      <section className="section">
        <h2 className="section__title">Планы питания</h2>
        <div className="plans-toolbar">
          <label className="form__group">
            <span className="form__label">Дата плана</span>
            <input className="form__input" type="date" value={date} onChange={(event) => setParams({ date: event.target.value })} />
          </label>
          <button type="button" className="btn btn--ghost" aria-pressed={!date} onClick={() => setParams({ date: "" })}>Все даты</button>
        </div>
      </section>
      <div className="plans-stack">
        {!plans && !error && <p role="status">Загрузка…</p>}
        {dayPlans?.length === 0 && <p>Планов за выбранный период пока нет</p>}
        {dayPlans?.map((plan) => (
          <article key={plan.id} className="day-plan">
            <header className="day-plan__header">
              <div>
                <h3 className="day-plan__title">{plan.name}</h3>
                <time dateTime={plan.date}>{displayDate(plan.date)}</time>
              </div>
              <p className="day-plan__calories">
                <span className="day-plan__calories-value">{plan.targetCalories}</span>
                <span className="day-plan__calories-label">ккал / день</span>
              </p>
            </header>
            <ul className="meal-timeline">
              {plan.meals.map((meal, index) => (
                <li className="timeline-item" key={index}>
                  <span className="timeline-item__dot" aria-hidden="true" />
                  <div className="timeline-item__content">
                    <span className="timeline-item__meal-type">{meal.type}</span>
                    <span className="timeline-item__meal-name">{meal.name}</span>
                    <span className="meal-item__macros">
                      {meal.calories} ккал · Б/Ж/У {meal.protein}/{meal.fat}/{meal.carbs} г
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
