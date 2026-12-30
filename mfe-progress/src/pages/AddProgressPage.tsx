import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import ProgressForm from "../components/ProgressForm";
import { api, errorMessage, localDate } from "../../../shared/api";

const optionalNumber = (value: string) => value === "" ? null : Number(value);

const AddProgressPage: React.FC = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    date: localDate(),
    age: "",
    weight: "",
    height: "",
    bodyFat: "",
    chest: "",
    waist: "",
    hips: "",
    arm: "",
    leg: "",
    notes: "",
  });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (pending) return;
    setPending(true);
    setError("");
    try {
      await api("/measurements", { body: {
        date: form.date,
        age: optionalNumber(form.age),
        weight: Number(form.weight),
        height: optionalNumber(form.height),
        bodyFat: optionalNumber(form.bodyFat),
        chest: optionalNumber(form.chest),
        waist: optionalNumber(form.waist),
        hips: optionalNumber(form.hips),
        arm: optionalNumber(form.arm),
        leg: optionalNumber(form.leg),
        notes: form.notes,
      } });
      navigate("/me/progress");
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
        <h1 className="page__title">Добавить замер</h1>
      </div>

      <ProgressForm
        form={form}
        onChange={handleChange}
        onSubmit={handleSubmit}
        onCancel={() => navigate(-1)}
        error={error}
        pending={pending}
      />
    </div>
  );
};

export default AddProgressPage;
