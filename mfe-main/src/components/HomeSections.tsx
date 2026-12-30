import React from "react";
import { Link } from "react-router-dom";
import { displayDate } from "../../../shared/api";
import type { Activity } from "../../../shared/api";

export interface FeatureItem {
  title: string;
  desc: string;
  link: string;
}

interface HeroSectionProps {
  title: string;
  accent: string;
  subtitle: string;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  title,
  accent,
  subtitle,
}) => (
  <div className="hero">
    <div className="hero__content">
      <h1 className="hero__title">
        {title} <span className="hero__title-accent">{accent}</span>
      </h1>
      <p className="hero__subtitle">{subtitle}</p>
      <div className="hero__actions">
        <Link to="/me/progress" className="btn btn--primary">
          Мой прогресс
        </Link>
        <Link to="/me/trainer" className="btn btn--ghost">
          Связаться с тренером
        </Link>
      </div>
    </div>
    <div className="hero__illustration">Fitness</div>
  </div>
);

interface FeaturesSectionProps {
  features: FeatureItem[];
}

export const FeaturesSection: React.FC<FeaturesSectionProps> = ({ features }) => (
  <section className="section">
    <h2 className="section__title">Возможности платформы</h2>
    <div className="features-grid">
      {features.map((feature) => (
        <Link key={feature.title} to={feature.link} className="feature-card">
          <h3 className="feature-card__title">{feature.title}</h3>
          <p className="feature-card__desc">{feature.desc}</p>
        </Link>
      ))}
    </div>
  </section>
);

interface ActivitySectionProps {
  items?: Activity[];
  error: string;
}

function describeActivity(item: Activity) {
  switch (item.kind) {
    case "measurements":
      return { text: item.label === "questionnaire" ? "Добавлены замеры из анкеты" : "Сохранён замер", link: "/me/progress" };
    case "meals":
      return { text: `Запись в дневнике: ${item.label}`, link: "/me/nutrition" };
    case "reports":
      return { text: `Создан отчёт: ${item.label}`, link: `/reports/${item.id}` };
    case "assignment":
      return { text: `Назначен план питания: ${item.label}`, link: "/me/nutrition" };
    case "message":
      return { text: "Новое сообщение от тренера", link: "/me/trainer" };
  }
}

const activityTime = new Intl.DateTimeFormat("ru-RU", { dateStyle: "medium", timeStyle: "short" });

export const ActivitySection: React.FC<ActivitySectionProps> = ({ items, error }) => (
  <section className="section">
    <h2 className="section__title">Последняя активность</h2>
    {error && <p role="alert">{error}</p>}
    {!items && !error && <p role="status">Загрузка…</p>}
    {items?.length === 0 && <p>Пока нет записей. Здесь появятся ваши замеры, приёмы пищи, отчёты и события от тренера.</p>}
    <div className="activity-list">
      {items?.map((item) => {
        const { text, link } = describeActivity(item);
        const { occurredAt } = item;
        const time = occurredAt.length === 10 ? displayDate(occurredAt) : activityTime.format(new Date(occurredAt));
        return (
          <div key={`${item.kind}-${item.id}`} className="activity-item">
            <Link className="activity-item__text" to={link}>{text}</Link>
            <time className="activity-item__time" dateTime={occurredAt}>{time}</time>
          </div>
        );
      })}
    </div>
  </section>
);
