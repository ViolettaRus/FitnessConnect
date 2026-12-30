import React from "react";

const fields = [
  { name: "age", label: "Возраст" },
  { name: "weight", label: "Вес (кг)", min: 0.1, step: 0.1, required: true },
  { name: "height", label: "Рост (см)" },
  { name: "chest", label: "Грудь (см)", step: 0.1 },
  { name: "waist", label: "Талия (см)", step: 0.1 },
  { name: "hips", label: "Бёдра (см)", step: 0.1 },
  { name: "arm", label: "Рука (см)", step: 0.1 },
  { name: "leg", label: "Нога (см)", step: 0.1 },
  { name: "bodyFat", label: "Жировая масса (%)", step: 0.1, max: 100 },
] as const;

interface ProgressFormProps {
  form: Record<typeof fields[number]["name"] | "date" | "notes", string>;
  onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onSubmit: (event: React.FormEvent) => void;
  onCancel: () => void;
  pending: boolean;
  error: string;
}

export default function ProgressForm({ form, onChange, onSubmit, onCancel, pending, error }: ProgressFormProps) {
  return (
    <div className="form-card">
      <form className="form" onSubmit={onSubmit}>
        {error && <p role="alert">{error}</p>}
        <label className="form__group">
          <span className="form__label">Дата</span>
          <input required type="date" name="date" value={form.date} onChange={onChange} className="form__input" />
        </label>
        <div className="form__row">
          {fields.map((field) => (
            <label key={field.name} className="form__group">
              <span className="form__label">{field.label}</span>
              <input type="number" min={"min" in field ? field.min : 0}
                max={"max" in field ? field.max : undefined} step={"step" in field ? field.step : 1}
                required={"required" in field && field.required}
                name={field.name} value={form[field.name]} onChange={onChange} className="form__input" />
            </label>
          ))}
        </div>
        <label className="form__group">
          <span className="form__label">Заметки</span>
          <textarea name="notes" value={form.notes} onChange={onChange}
            className="form__textarea" maxLength={2000} rows={3} />
        </label>
        <div className="form__actions">
          <button type="button" className="btn btn--ghost" onClick={onCancel}>Отмена</button>
          <button type="submit" className="btn btn--primary" disabled={pending}>Сохранить замер</button>
        </div>
      </form>
    </div>
  );
}
