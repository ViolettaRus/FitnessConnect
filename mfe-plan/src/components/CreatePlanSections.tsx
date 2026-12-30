import React from "react";

export interface MealEntry {
  id: string;
  type: string;
  name: string;
  calories: string;
  protein: string;
  fat: string;
  carbs: string;
}

interface PlanMainInfoProps {
  planName: string;
  date: string;
  targetCalories: string;
  onPlanNameChange: (value: string) => void;
  onDateChange: (value: string) => void;
  onTargetCaloriesChange: (value: string) => void;
}

export const PlanMainInfo: React.FC<PlanMainInfoProps> = ({
  planName,
  date,
  targetCalories,
  onPlanNameChange,
  onDateChange,
  onTargetCaloriesChange,
}) => (
  <div className="form-card">
    <h2 className="form-card__title">Основная информация</h2>
    <div className="form__row">
      <div className="form__group">
        <label className="form__label" htmlFor="plan-name">Название плана</label>
        <input
          id="plan-name"
          type="text"
          value={planName}
          onChange={(event) => onPlanNameChange(event.target.value)}
          placeholder="Например: Базовый день — дефицит"
          className="form__input"
          required
        />
      </div>
      <div className="form__group">
        <label className="form__label" htmlFor="plan-date">Дата</label>
        <input
          id="plan-date"
          type="date"
          required
          value={date}
          onChange={(event) => onDateChange(event.target.value)}
          className="form__input"
        />
      </div>
      <div className="form__group">
        <label className="form__label" htmlFor="plan-calories">Целевые калории</label>
        <input
          id="plan-calories"
          type="number"
          min="0"
          step="any"
          value={targetCalories}
          onChange={(event) => onTargetCaloriesChange(event.target.value)}
          placeholder="2000"
          className="form__input"
        />
      </div>
    </div>
  </div>
);

interface MealFormBlockProps {
  meal: MealEntry;
  index: number;
  mealTypes: string[];
  canRemove: boolean;
  onChange: (index: number, field: Exclude<keyof MealEntry, "id">, value: string) => void;
  onRemove: (index: number) => void;
}

const MealFormBlock: React.FC<MealFormBlockProps> = ({
  meal,
  index,
  mealTypes,
  canRemove,
  onChange,
  onRemove,
}) => (
  <div className="meal-form-block">
    <div className="meal-form-block__header">
      <span className="meal-form-block__number">#{index + 1}</span>
      <select
        aria-label={`Тип приёма пищи ${index + 1}`}
        value={meal.type}
        onChange={(event) => onChange(index, "type", event.target.value)}
        className="form__input form__input--select"
      >
        {mealTypes.map((type) => (
          <option key={type} value={type}>
            {type}
          </option>
        ))}
      </select>
      {canRemove && (
        <button type="button" className="btn-remove" aria-label={`Удалить приём пищи ${index + 1}`} onClick={() => onRemove(index)}>
          &times;
        </button>
      )}
    </div>

    <div className="form__row">
      <div className="form__group form__group--wide">
        <label className="form__label" htmlFor={`${meal.id}-name`}>Название блюда</label>
        <input
          id={`${meal.id}-name`}
          type="text"
          required
          value={meal.name}
          onChange={(event) => onChange(index, "name", event.target.value)}
          placeholder="Овсяная каша с ягодами"
          className="form__input"
        />
      </div>
      {(["calories", "protein", "fat", "carbs"] as const).map((field) => (
        <div key={field} className="form__group">
          <label className="form__label" htmlFor={`${meal.id}-${field}`}>
            {field === "calories"
              ? "Калории"
              : field === "protein"
              ? "Белки (г)"
              : field === "fat"
              ? "Жиры (г)"
              : "Углеводы (г)"}
          </label>
          <input
            id={`${meal.id}-${field}`}
            type="number"
            min="0"
            step="any"
            value={meal[field]}
            onChange={(event) => onChange(index, field, event.target.value)}
            placeholder={field === "calories" ? "320" : field === "carbs" ? "55" : "12"}
            className="form__input"
          />
        </div>
      ))}
    </div>
  </div>
);

interface MealFormListProps {
  meals: MealEntry[];
  mealTypes: string[];
  totalCalories: number;
  onAddMeal: () => void;
  onRemoveMeal: (index: number) => void;
  onUpdateMeal: (index: number, field: Exclude<keyof MealEntry, "id">, value: string) => void;
}

export const MealFormList: React.FC<MealFormListProps> = ({
  meals,
  mealTypes,
  totalCalories,
  onAddMeal,
  onRemoveMeal,
  onUpdateMeal,
}) => (
  <div className="form-card">
    <div className="form-card__header">
      <h2 className="form-card__title">
        Приёмы пищи
        <span className="form-card__subtitle">Итого: {totalCalories} ккал</span>
      </h2>
      <button type="button" className="btn btn--ghost btn--sm" onClick={onAddMeal}>
        + Добавить приём пищи
      </button>
    </div>

    {meals.map((meal, index) => (
      <MealFormBlock
        key={meal.id}
        meal={meal}
        index={index}
        mealTypes={mealTypes}
        canRemove={meals.length > 1}
        onChange={onUpdateMeal}
        onRemove={onRemoveMeal}
      />
    ))}
  </div>
);
