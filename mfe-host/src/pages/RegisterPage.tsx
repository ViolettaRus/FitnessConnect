import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import AuthField from "../components/AuthField";
import { api, errorMessage, localDate, readImage } from "../../../shared/api";
import type { AuthSession } from "../shared/auth";
import { signIn } from "../store/authSlice";
import { useAppDispatch } from "../store/hooks";
import "./AuthPage.css";

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [form, setForm] = useState({
    name: "",
    lastName: "",
    phone: "",
    contact: "",
    invitation: "",
    age: "",
    height: "",
    weight: "",
    bodyFat: "",
    waist: "",
    chest: "",
    hips: "",
    arm: "",
    leg: "",
    goal: "",
    contraindications: "",
    experience: "",
    nutrition: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [pending, setPending] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pending) return;
    if (!form.name.trim() || !form.contact.trim() || !form.password || !form.confirmPassword) {
      setError("Заполните все поля");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Пароли не совпадают");
      return;
    }
    if (form.password.length < 8) {
      setError("Пароль должен быть не менее 8 символов");
      return;
    }
    if (photos.length > 3) {
      setError("Выберите не более трёх фотографий");
      return;
    }
    const { contact, password, confirmPassword, invitation, ...questionnaire } = form;
    setPending(true);
    setError("");
    try {
      const session = await api<AuthSession>("/register", {
        body: {
          email: contact, password, invitation, questionnaire, registrationDate: localDate(),
          photos: await Promise.all(photos.map(readImage)),
        },
      });
      dispatch(signIn(session));
      navigate("/me", { replace: true });
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setPending(false);
    }
  };

  const fields = [
    { id: "name", name: "name", label: "Имя", placeholder: "Имя" },
    { id: "lastName", name: "lastName", label: "Фамилия", placeholder: "Фамилия" },
    {
      id: "contact",
      name: "contact",
      label: "Email",
      placeholder: "Введите email",
    },
    { id: "phone", name: "phone", label: "Телефон", placeholder: "Телефон (необязательно)" },
    { id: "invitation", name: "invitation", label: "Приглашение тренера", placeholder: "Код приглашения (необязательно)" },
    { id: "age", name: "age", label: "Возраст", placeholder: "Ваш возраст" },
    { id: "height", name: "height", label: "Рост", placeholder: "Ваш рост" },
    { id: "weight", name: "weight", label: "Вес (кг)", placeholder: "Вес, кг" },
    { id: "bodyFat", name: "bodyFat", label: "Жировая масса (%)", placeholder: "Жировая масса, %" },
    { id: "waist", name: "waist", label: "Обхват талии", placeholder: "Обхват талии" },
    { id: "chest", name: "chest", label: "Обхват груди", placeholder: "Обхват груди" },
    { id: "hips", name: "hips", label: "Обхват бедер", placeholder: "Обхват бедер" },
    { id: "arm", name: "arm", label: "Обхват руки", placeholder: "Обхват руки" },
    { id: "leg", name: "leg", label: "Обхват ноги", placeholder: "Обхват ноги" },
  ] as const;

  const textAreas = [
    {
      id: "goal",
      name: "goal",
      label: "Цель и ожидаемый результат",
      placeholder: "Цель и ожидаемый результат",
    },
    {
      id: "contraindications",
      name: "contraindications",
      label: "Противопоказания, заболевания и ограничения",
      placeholder: "Противопоказания, заболевания и ограничения",
    },
    {
      id: "experience",
      name: "experience",
      label: "Опыт тренировок",
      placeholder: "Опыт тренировок",
    },
    {
      id: "nutrition",
      name: "nutrition",
      label: "Текущий рацион питания",
      placeholder: "Текущий рацион питания",
    },
  ] as const;

  return (
    <AuthCard
      title="Регистрация"
      footerText="Уже есть аккаунт?"
      footerLinkText="Войти"
      footerLinkTo="/login"
      showLogo={false}
      variant="registration"
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        {error && <div className="auth-form__error" role="alert">{error}</div>}

        {fields.map((field) => (
          <AuthField
            key={field.id}
            id={field.id}
            name={field.name}
            label={field.label}
            placeholder={field.placeholder}
            value={form[field.name]}
            onChange={handleChange}
            type={field.name === "contact" ? "email" : field.name === "phone" ? "tel" : "text"}
            hideLabel
          />
        ))}

        {textAreas.map((field) => (
          <AuthField
            key={field.id}
            id={field.id}
            name={field.name}
            label={field.label}
            placeholder={field.placeholder}
            value={form[field.name]}
            onChange={handleChange}
            multiline
            hideLabel
          />
        ))}

        <div className="auth-upload">
          <p className="auth-upload__title">
            Прикрепите фотографии в полный рост: спереди, сбоку, со спины
          </p>
          <p className="auth-upload__hint">
            Фотографии должны быть сделаны в однотонном белье при хорошем освещении
          </p>
          <label className="auth-upload__button">
            <input type="file" multiple accept="image/jpeg,image/png,image/webp"
              onChange={(event) => {
                setPhotos(Array.from(event.target.files ?? []));
                setError("");
              }} />
            Загрузить фото
          </label>
          {photos.length > 0 && <p>Выбрано файлов: {photos.length}</p>}
        </div>

        <AuthField
          id="password"
          name="password"
          type="password"
          label="Пароль"
          placeholder="Введите пароль"
          value={form.password}
          onChange={handleChange}
          autoComplete="new-password"
          hideLabel
        />
        <AuthField
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          label="Подтвердите пароль"
          placeholder="Повторите пароль"
          value={form.confirmPassword}
          onChange={handleChange}
          autoComplete="new-password"
          hideLabel
        />
        <button type="submit" className="auth-form__submit" disabled={pending}>
          Регистрация
        </button>
      </form>
    </AuthCard>
  );
};

export default RegisterPage;
