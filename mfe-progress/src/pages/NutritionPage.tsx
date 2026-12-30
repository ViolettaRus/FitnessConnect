import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AssignedPlanSection, MacroSummary, Meal, MealsSection } from "../components/NutritionSections";
import { api, errorMessage, localDate } from "../../../shared/api";
import type { Assignment } from "../../../shared/api";

export default function NutritionPage() {
  const [params, setParams] = useSearchParams();
  const date = params.get("date") || localDate();
  const [data, setData] = useState<{ meals: Meal[]; assignments: Assignment[] }>();
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };
    Promise.all([api<Meal[]>("/meals", options), api<Assignment[]>("/my-assignments", options)])
      .then(([meals, assignments]) => setData({ meals, assignments }))
      .catch((failure) => { if (!controller.signal.aborted) setError(errorMessage(failure)); });
    return () => controller.abort();
  }, []);

  const meals = data?.meals.filter((meal) => meal.date === date).sort((a, b) => a.time.localeCompare(b.time)) ?? [];
  const assignments = data?.assignments.filter((entry) => entry.startDate <= date && date <= entry.endDate) ?? [];
  const totals = meals.reduce((total, meal) => ({
    calories: total.calories + meal.calories,
    protein: total.protein + meal.protein,
    fat: total.fat + meal.fat,
    carbs: total.carbs + meal.carbs,
  }), { calories: 0, protein: 0, fat: 0, carbs: 0 });

  return (
    <div className="page">
      <div className="page__header">
        <h1 className="page__title">Питание</h1>
        <label className="form__group">
          <span>Дата дневника</span>
          <input className="form__input" type="date" value={date}
            onChange={(event) => setParams(event.target.value ? { date: event.target.value } : {})} />
        </label>
      </div>
      {error && <p role="alert">{error}</p>}
      {!data && !error && <p role="status">Загрузка…</p>}
      {data && <>
        <MacroSummary {...totals} />
        <AssignedPlanSection assignments={assignments} />
        <MealsSection meals={meals} date={date} />
      </>}
    </div>
  );
}
