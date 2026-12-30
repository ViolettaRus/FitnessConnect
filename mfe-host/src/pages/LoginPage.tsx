import React, { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import AuthField from "../components/AuthField";
import {
  getDefaultRouteByRole,
  AuthSession,
} from "../shared/auth";
import { api, errorMessage } from "../../../shared/api";
import { selectAuthSession, signIn } from "../store/authSlice";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import "./AuthPage.css";

type LoginForm = {
  email: string;
  password: string;
};

type LoginTouched = Partial<Record<keyof LoginForm, boolean>>;
type LoginErrors = Partial<Record<keyof LoginForm, string>>;

const validateEmail = (email: string) => {
  if (!email.trim()) return "Введите email";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Введите корректный email";
  return "";
};

const validatePassword = (password: string) => {
  if (!password) return "Введите пароль";
  if (password.length < 6) return "Пароль должен быть не менее 6 символов";
  return "";
};

const getValidationErrors = (form: LoginForm): LoginErrors => ({
  email: validateEmail(form.email),
  password: validatePassword(form.password),
});

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [form, setForm] = useState({ email: "", password: "" });
  const [touched, setTouched] = useState<LoginTouched>({});
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const session = useAppSelector(selectAuthSession);
  if (session) {
    return (
      <Navigate
        to={getDefaultRouteByRole(session.role)}
        replace
        state={{ message: "Вы уже вошли в систему" }}
      />
    );
  }

  const validationErrors = getValidationErrors(form);
  const isFormValid = !validationErrors.email && !validationErrors.password;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleBlur = (
    e: React.FocusEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setTouched({ ...touched, [e.target.name]: true });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setTouched({ email: true, password: true });
    if (!isFormValid || pending) {
      return;
    }

    setPending(true);
    setError("");
    try {
      const session = await api<AuthSession>("/login", { body: form });
      dispatch(signIn(session));
      navigate(getDefaultRouteByRole(session.role), { replace: true });
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setPending(false);
    }
  };

  return (
    <AuthCard
      title="Вход"
      footerText="Нет аккаунта?"
      footerLinkText="Зарегистрироваться"
      footerLinkTo="/register"
      showLogo={false}
      variant="compact"
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        {error && <div className="auth-form__error" role="alert">{error}</div>}
        <AuthField
          id="email"
          name="email"
          type="email"
          label="Email"
          placeholder="Введите email"
          value={form.email}
          onChange={handleChange}
          onBlur={handleBlur}
          autoComplete="email"
          hideLabel
          error={touched.email ? validationErrors.email : ""}
        />
        <AuthField
          id="password"
          name="password"
          type="password"
          label="Пароль"
          placeholder="Введите пароль"
          value={form.password}
          onChange={handleChange}
          onBlur={handleBlur}
          autoComplete="current-password"
          hideLabel
          error={touched.password ? validationErrors.password : ""}
        />
        <button type="submit" className="auth-form__submit" disabled={!isFormValid || pending}>
          Войти
        </button>
      </form>
    </AuthCard>
  );
};

export default LoginPage;
