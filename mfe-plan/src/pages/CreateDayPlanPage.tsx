import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, errorMessage, localDate } from "../../../shared/api";
import {
  MealEntry,
  MealFormList,
  PlanMainInfo,
} from "../components/CreatePlanSections";

const defaultMeal = (): MealEntry => ({
  id: crypto.randomUUID(),
  type: "Завтрак",
  name: "",
  calories: "",
  protein: "",
  fat: "",
  carbs: "",
});

const mealTypes = ["Завтрак", "Второй завтрак", "Обед", "Перекус", "Ужин", "Поздний ужин"];

const CreateDayPlanPage: React.FC = () => {
  const navigate = useNavigate();
  const [planName, setPlanName] = useState("");
  const [date, setDate] = useState(localDate);
  const [targetCalories, setTargetCalories] = useState("");
  const [meals, setMeals] = useState<MealEntry[]>(() => [defaultMeal()]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const addMeal = () => setMeals((previous) => [...previous, defaultMeal()]);

  const removeMeal = (idx: number) =>
    setMeals(meals.filter((_, i) => i !== idx));

  const updateMeal = (idx: number, field: Exclude<keyof MealEntry, "id">, value: string) => {
    const updated = [...meals];
    updated[idx] = { ...updated[idx], [field]: value };
    setMeals(updated);
  };

  const totalCalories = meals.reduce(
    (sum, m) => sum + (Number(m.calories) || 0),
    0
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pending) return;
    setPending(true);
    setError("");
    try {
      await api("/plans", { body: {
        name: planName.trim(), date, targetCalories: targetCalories ? Number(targetCalories) : totalCalories,
        meals: meals.map(({ type, name, calories, protein, fat, carbs }) => ({
          type, name: name.trim(), calories: Number(calories), protein: Number(protein), fat: Number(fat), carbs: Number(carbs),
        })),
      } });
      navigate(`/plans?date=${date}`);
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
        <h1 className="page__title">Создать план питания на день</h1>
      </div>

      <form className="create-plan-form" onSubmit={handleSubmit}>
        {error && <p role="alert">{error}</p>}
        <PlanMainInfo
          planName={planName}
          date={date}
          targetCalories={targetCalories}
          onPlanNameChange={setPlanName}
          onDateChange={setDate}
          onTargetCaloriesChange={setTargetCalories}
        />
        <MealFormList
          meals={meals}
          mealTypes={mealTypes}
          totalCalories={totalCalories}
          onAddMeal={addMeal}
          onRemoveMeal={removeMeal}
          onUpdateMeal={updateMeal}
        />

        <div className="form__actions form__actions--bottom">
          <button type="button" className="btn btn--ghost" onClick={() => navigate(-1)}>
            Отмена
          </button>
          <button type="submit" className="btn btn--primary" disabled={pending}>
            Сохранить план
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateDayPlanPage;
