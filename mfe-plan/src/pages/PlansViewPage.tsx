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
        <Link className="btn btn--primary" to="/plans/create">+ Создать план на день</Link>
        <Link className="btn btn--ghost" to="/plans/assign">Назначить клиенту</Link>
      </div>
      {error && <p role="alert">{error}</p>}
      <section className="section">
        <h2>Категории питания</h2>
        <form className="inline-form" onSubmit={addCategory}>
          <label className="form__group">
            <span>Название группы</span>
            <input className="form__input" value={newCategory} onChange={(event) => setNewCategory(event.target.value)} />
          </label>
          <button className="btn btn--primary" disabled={!plans || pending || !newCategory.trim()}>Добавить категорию</button>
        </form>
        <div className="nutrition-category-grid">
          {categories.map((category) => <article key={category.id} className="nutrition-category-card">{category.name}</article>)}
        </div>
      </section>
      <section className="section">
        <h2>Планы питания</h2>
        <label className="form__group">
          <span>Дата плана</span>
          <input className="form__input" type="date" value={date} onChange={(event) => setParams({ date: event.target.value })} />
        </label>
        <button className="btn btn--ghost" onClick={() => setParams({ date: "" })}>Все даты</button>
        {!plans && !error && <p role="status">Загрузка…</p>}
        {dayPlans?.length === 0 && <p>Планов за выбранный период пока нет</p>}
        {dayPlans?.map((plan) => (
          <article key={plan.id} className="section">
            <h3>{plan.name}</h3>
            <p>{displayDate(plan.date)} · {plan.targetCalories} ккал</p>
            <ul>{plan.meals.map((meal, index) => <li key={index}>{meal.type}: {meal.name}</li>)}</ul>
          </article>
        ))}
      </section>
    </div>
  );
}
