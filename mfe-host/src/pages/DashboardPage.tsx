import React, { useEffect, useRef, useState } from "react";
import { api, errorMessage, questionnaireFields, readImage } from "../../../shared/api";
import "./DashboardPage.css";

interface ProfileForm {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  age: string;
}

type ProfileErrors = Partial<Record<keyof ProfileForm, string>>;

const initialProfile: ProfileForm = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  age: "",
};

const validateProfile = (profile: ProfileForm): ProfileErrors => {
  const errors: ProfileErrors = {};

  if (!profile.firstName.trim()) errors.firstName = "Введите имя";
  if (!profile.lastName.trim()) errors.lastName = "Введите фамилию";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) {
    errors.email = "Введите корректный email";
  }
  if (profile.age && Number(profile.age) < 14) {
    errors.age = "Возраст должен быть не меньше 14 лет";
  }

  return errors;
};

const DashboardPage: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [profile, setProfile] = useState(initialProfile);
  const [draft, setDraft] = useState(initialProfile);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [questionnaire, setQuestionnaire] = useState<Record<string, string>>({});
  const [photos, setPhotos] = useState<string[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [formError, setFormError] = useState("");
  const [saveStatus, setSaveStatus] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    api<Partial<ProfileForm> & { avatar?: string; questionnaire?: Record<string, string>; photos?: string[] }>("/profile", { signal }).then((data) => {
      const { firstName = "", lastName = "", email = "", phone = "", age = "", avatar = "" } = data;
      const loadedProfile = { firstName, lastName, email, phone, age };
      setProfile(loadedProfile);
      setDraft(loadedProfile);
      setAvatarUrl(avatar);
      setQuestionnaire(data.questionnaire ?? {});
      setPhotos(data.photos ?? []);
      setLoaded(true);
    }).catch((error) => { if (!signal.aborted) setFormError(errorMessage(error)); });
    return () => controller.abort();
  }, []);

  const initials = `${profile.firstName[0] ?? ""}${profile.lastName[0] ?? ""}` || "К";

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setDraft({ ...draft, [event.target.name]: event.target.value });
    setErrors({ ...errors, [event.target.name]: "" });
    setFormError("");
    setSaveStatus("");
  };

  const handleEdit = async () => {
    if (!isEditing) {
      setIsEditing(true);
      return;
    }

    const validationErrors = validateProfile(draft);
    setErrors(validationErrors);

    if (Object.values(validationErrors).some(Boolean)) {
      setFormError("Проверьте данные профиля");
      return;
    }

    setPending(true);
    try {
      await api("/profile", { body: draft });
      setProfile(draft);
      setIsEditing(false);
      setSaveStatus("Данные сохранены");
    } catch (error) {
      setFormError(errorMessage(error));
    } finally {
      setPending(false);
    }
  };

  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setPending(true);
    setFormError("");
    try {
      const avatar = await readImage(file);
      await api("/profile", { body: { avatar } });
      setAvatarUrl(avatar);
    } catch (error) {
      setFormError(errorMessage(error));
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="dashboard page">
      <header className="dashboard__header">
        <div>
          <h1 className="dashboard__title">Личный кабинет</h1>
          <p className="dashboard__greeting">Просмотр и редактирование профиля клиента</p>
        </div>
      </header>

      <section className="dashboard__section profile-card">
        <button
          type="button"
          className="profile-card__avatar"
          onClick={() => fileInputRef.current?.click()}
          aria-label="Загрузить аватар"
          disabled={!loaded || pending}
        >
          {avatarUrl ? <img src={avatarUrl} alt="Аватар пользователя" /> : initials}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="profile-card__file"
          onChange={handleAvatarChange}
        />

        <div className="profile-card__content">
          <div className="section__header">
            <h2 className="section__title">Данные пользователя</h2>
            <button className="btn btn--primary btn--sm" onClick={handleEdit} disabled={!loaded || pending}>
              {isEditing ? "Сохранить" : "Редактировать"}
            </button>
          </div>

          {formError && <div className="profile-card__error">{formError}</div>}
          {saveStatus && <div className="profile-card__success">{saveStatus}</div>}

          <div className="profile-form">
            {[
              { name: "firstName", label: "Имя", type: "text" },
              { name: "lastName", label: "Фамилия", type: "text" },
              { name: "email", label: "Email", type: "email" },
              { name: "phone", label: "Телефон", type: "tel" },
              { name: "age", label: "Возраст", type: "number" },
            ].map((field) => (
              <label key={field.name} className="profile-form__field">
                <span className="profile-form__label">{field.label}</span>
                <input
                  name={field.name}
                  type={field.type}
                  value={draft[field.name as keyof ProfileForm]}
                  onChange={handleChange}
                  onFocus={() => setIsEditing(true)}
                  disabled={!isEditing || pending}
                  className={`form__input${
                    errors[field.name as keyof ProfileForm] ? " form__input--error" : ""
                  }`}
                />
                {errors[field.name as keyof ProfileForm] && (
                  <span className="profile-form__error">
                    {errors[field.name as keyof ProfileForm]}
                  </span>
                )}
              </label>
            ))}
          </div>
        </div>
      </section>
      {questionnaireFields.some(([key]) => questionnaire[key]?.trim()) && (
        <section className="section">
          <h2 className="section__title">Анкета клиента</h2>
          <dl className="profile-form">
            {questionnaireFields.map(([key, label]) => questionnaire[key]?.trim() && (
              <div key={key} className="profile-form__field">
                <dt className="profile-form__label">{label}</dt>
                <dd>{questionnaire[key]}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      {photos.length > 0 && (
        <section className="section">
          <h2 className="section__title">Фотографии из анкеты</h2>
          <div className="client-photo-grid">
            {photos.map((photo, index) => <img src={photo} key={index} alt={`Фото из анкеты ${index + 1}`} />)}
          </div>
        </section>
      )}
    </div>
  );
};

export default DashboardPage;
