import React from "react";
import {
  ActivitySection,
  FeatureItem,
  FeaturesSection,
  HeroSection,
} from "../components/HomeSections";

const features: FeatureItem[] = [
  { title: "Профиль и аватар", desc: "Просматривайте и редактируйте данные своего профиля", link: "/me" },
  { title: "Отслеживайте прогресс", desc: "Вносите замеры тела по датам и смотрите динамику", link: "/me/progress" },
  { title: "План питания", desc: "Получайте назначенный тренером план питания", link: "/me/nutrition" },
  { title: "Чат с тренером", desc: "Пишите тренеру и смотрите комментарии по отчётам", link: "/me/trainer" },
];

const recentActivity = [
  { text: "Добавлен замер веса — 75.2 кг", time: "2 часа назад" },
  { text: "Завтрак внесён в дневник питания", time: "5 часов назад" },
  { text: "Новое сообщение от тренера", time: "1 день назад" },
  { text: "Назначен новый план питания", time: "2 дня назад" },
];

const HomePage: React.FC = () => {
  return (
    <div className="page">
      <HeroSection
        title="Добро пожаловать в"
        accent="FitnessConnect"
        subtitle="Клиентский кабинет для профиля, прогресса, отчётов, комментариев тренера и плана питания."
      />
      <FeaturesSection features={features} />
      <ActivitySection items={recentActivity} />
    </div>
  );
};

export default HomePage;
