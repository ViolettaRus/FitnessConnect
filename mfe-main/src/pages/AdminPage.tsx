import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { api, errorMessage, readImage } from "../../../shared/api";

interface CoachContacts {
  name: string;
  email: string;
  phone: string;
  telegram: string;
  whatsapp: string;
}

const defaultContacts: CoachContacts = {
  name: "", email: "", phone: "", telegram: "", whatsapp: "",
};

const AdminPage: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [contacts, setContacts] = useState(defaultContacts);
  const [saveStatus, setSaveStatus] = useState("");
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    api<Partial<CoachContacts> & { avatar?: string }>("/profile", { signal: controller.signal }).then(({ avatar, ...data }) => {
      setContacts({ ...defaultContacts, ...data });
      setAvatarUrl(avatar ?? "");
      setLoaded(true);
    }).catch((failure) => { if (!controller.signal.aborted) setError(errorMessage(failure)); });
    return () => controller.abort();
  }, []);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setContacts({ ...contacts, [event.target.name]: event.target.value });
    setSaveStatus("");
  };

  const handleSaveContacts = async (event: React.FormEvent) => {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      await api("/profile", { body: contacts });
      setSaveStatus("Контакты сохранены");
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setPending(false);
    }
  };

  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setPending(true);
    setError("");
    try {
      const avatar = await readImage(file);
      await api("/profile", { body: { avatar } });
      setAvatarUrl(avatar);
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="page">
      <div className="page__header">
        <h1 className="page__title">Профиль тренера</h1>
      </div>

      <div className="coach-profile section">
        <button
          className="coach-profile__avatar"
          type="button"
          onClick={() => fileInputRef.current?.click()}
          aria-label="Загрузить фото профиля"
          disabled={!loaded || pending}
        >
          {avatarUrl ? <img src={avatarUrl} alt="Фото тренера" /> : "Т"}
        </button>
        <input
          ref={fileInputRef}
          className="visually-hidden"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleAvatarChange}
        />

        <div className="coach-profile__content">
          <h2 className="section__title">{contacts.name || "Контакты тренера"}</h2>
          <p className="coach-profile__subtitle">
            Фитнес-тренер, специалист по снижению веса и питанию
          </p>
          <form onSubmit={handleSaveContacts}>
            {error && <p role="alert">{error}</p>}
            <div className="coach-contact-grid">
              {[
                { name: "name", label: "Имя", type: "text" },
                { name: "email", label: "Почта", type: "email" },
                { name: "phone", label: "Телефон", type: "tel" },
                { name: "telegram", label: "Telegram", type: "text" },
                { name: "whatsapp", label: "WhatsApp", type: "tel" },
              ].map((field) => (
                <label key={field.name} className="form__group">
                  <span className="form__label">{field.label}</span>
                  <input
                    className="form__input"
                    name={field.name}
                    type={field.type}
                    value={contacts[field.name as keyof CoachContacts]}
                    disabled={!loaded || pending}
                    onChange={handleChange}
                  />
                </label>
              ))}
            </div>
            <div className="coach-profile__actions">
              <button type="submit" className="btn btn--primary" disabled={!loaded || pending}>
                Сохранить контакты
              </button>
              {saveStatus && (
                <span className="status-badge status-badge--active">{saveStatus}</span>
              )}
            </div>
          </form>
        </div>
      </div>

      <div className="section">
        <h2 className="section__title">Быстрые действия</h2>
        <div className="feature-actions">
          <Link className="feature-card" to="/coach">
            <h3 className="feature-card__title">Открыть клиентов</h3>
            <p className="feature-card__desc">Просмотр профилей, отчётов и параметров тела.</p>
          </Link>
          <Link className="feature-card" to="/plans">
            <h3 className="feature-card__title">База питания</h3>
            <p className="feature-card__desc">Категории, шаблоны и планы питания клиентов.</p>
          </Link>
          <Link className="feature-card" to="/chat">
            <h3 className="feature-card__title">Чаты</h3>
            <p className="feature-card__desc">Личные сообщения клиентам.</p>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminPage;
