import React from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import NutritionPage from "./pages/NutritionPage";
import ProgressPage from "./pages/ProgressPage";
import AddProgressPage from "./pages/AddProgressPage";
import AddMealPage from "./pages/AddMealPage";
import AllReportsPage from "./pages/AllReportsPage";
import CreateReportPage from "./pages/CreateReportPage";
import ReportPage from "./pages/ReportPage";

const App: React.FC = () => {
  const { pathname } = useLocation();

  const section = pathname.replace(/^\/me\//, "/").split("/")[1];
  const indexPage = section === "nutrition" ? (
    <NutritionPage />
  ) : section === "reports" ? (
    <AllReportsPage />
  ) : (
    <ProgressPage />
  );
  const addPage = section === "nutrition" ? (
    <AddMealPage />
  ) : section === "reports" ? (
    <CreateReportPage />
  ) : (
    <AddProgressPage />
  );

  return (
    <Routes>
      <Route index element={indexPage} />
      <Route path="add" element={addPage} />
      {section === "reports" && <Route path=":id" element={<ReportPage />} />}
      <Route path="*" element={<p className="page">Страница не найдена</p>} />
    </Routes>
  );
};

export default App;
