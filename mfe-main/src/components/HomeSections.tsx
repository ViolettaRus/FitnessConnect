import React from "react";
import { Link } from "react-router-dom";

export interface FeatureItem {
  title: string;
  desc: string;
  link: string;
}

export interface ActivityItem {
  text: string;
  time: string;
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
  items: ActivityItem[];
}

export const ActivitySection: React.FC<ActivitySectionProps> = ({ items }) => (
  <section className="section">
    <h2 className="section__title">Последняя активность</h2>
    <div className="activity-list">
      {items.map((item) => (
        <div key={`${item.text}-${item.time}`} className="activity-item">
          <span className="activity-item__text">{item.text}</span>
          <span className="activity-item__time">{item.time}</span>
        </div>
      ))}
    </div>
  </section>
);
