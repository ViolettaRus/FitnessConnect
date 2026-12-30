import React from "react";
import { Link } from "react-router-dom";
import { displayDate } from "../../../shared/api";
import type { Assignment } from "../../../shared/api";

export interface Meal {
  id: string;
  date: string;
  name: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  time: string;
}

interface MacroSummaryProps {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

export const MacroSummary: React.FC<MacroSummaryProps> = ({
  calories,
  protein,
  fat,
  carbs,
}) => (
  <div className="macro-cards">
    <div className="macro-card macro-card--calories">
      <span className="macro-card__value">{calories}</span>
      <span className="macro-card__label">Калории</span>
    </div>
    <div className="macro-card">
      <span className="macro-card__value">{protein}г</span>
      <span className="macro-card__label">Белки</span>
    </div>
    <div className="macro-card">
      <span className="macro-card__value">{fat}г</span>
      <span className="macro-card__label">Жиры</span>
    </div>
    <div className="macro-card">
      <span className="macro-card__value">{carbs}г</span>
      <span className="macro-card__label">Углеводы</span>
    </div>
  </div>
);

export const AssignedPlanSection: React.FC<{ assignments: Assignment[] }> = ({ assignments }) => (
  <section className="section">
    <h2 className="section__title">Назначенные планы питания</h2>
    {assignments.length === 0 && <p>На эту дату нет назначений</p>}
    {assignments.map(({ id, plan, startDate, endDate }) => (
      <article key={id} className="section">
        <h3>{plan.name}</h3>
        <p>{displayDate(startDate)}–{displayDate(endDate)} · {plan.targetCalories} ккал</p>
        <ul>{plan.meals.map((meal, index) => (
          <li key={index}>{meal.type}: {meal.name} · {meal.calories} ккал · БЖУ {meal.protein}/{meal.fat}/{meal.carbs}</li>
        ))}</ul>
      </article>
    ))}
  </section>
);

interface MealListProps {
  meals: Meal[];
}

export const MealList: React.FC<MealListProps> = ({ meals }) => (
  <div className="meal-list">
    {meals.map((meal) => (
      <div key={meal.id} className="meal-item">
        <div className="meal-item__time">{meal.time}</div>
        <div className="meal-item__info">
          <span className="meal-item__name">{meal.name}</span>
          <div className="meal-item__macros">
            <span>Б: {meal.protein}г</span>
            <span>Ж: {meal.fat}г</span>
            <span>У: {meal.carbs}г</span>
          </div>
        </div>
        <div className="meal-item__calories">{meal.calories} ккал</div>
      </div>
    ))}
  </div>
);

interface MealsSectionProps {
  meals: Meal[];
  date: string;
}

export const MealsSection: React.FC<MealsSectionProps> = ({ meals, date }) => (
  <section className="section">
    <div className="section__header">
      <h2 className="section__title">Приёмы пищи</h2>
      <Link to={`/me/nutrition/add?date=${date}`} className="btn btn--primary btn--sm">
        + Добавить
      </Link>
    </div>
    {meals.length ? <MealList meals={meals} /> : <p>На эту дату нет записей</p>}
  </section>
);
