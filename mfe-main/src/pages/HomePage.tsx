import React, { useEffect, useState } from "react";
import { api, errorMessage } from "../../../shared/api";
import type { Activity } from "../../../shared/api";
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

const HomePage: React.FC = () => {
  const [activity, setActivity] = useState<Activity[]>();
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    api<Activity[]>("/activity", { signal: controller.signal }).then(setActivity)
      .catch((failure) => { if (!controller.signal.aborted) setError(errorMessage(failure)); });
    return () => controller.abort();
  }, []);

  return (
    <div className="page">
      <HeroSection
        title="Добро пожаловать в"
        accent="FitnessConnect"
        subtitle="Клиентский кабинет для профиля, прогресса, отчётов, комментариев тренера и плана питания."
      />
      <FeaturesSection features={features} />
      <ActivitySection items={activity} error={error} />
    </div>
  );
};

export default HomePage;
