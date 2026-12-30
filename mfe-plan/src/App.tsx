import React from "react";
import { Routes, Route } from "react-router-dom";
import PlansViewPage from "./pages/PlansViewPage";
import CreateDayPlanPage from "./pages/CreateDayPlanPage";
import AssignPlanPage from "./pages/AssignPlanPage";

const App: React.FC = () => {
  return (
    <Routes>
      <Route index element={<PlansViewPage />} />
      <Route path="create" element={<CreateDayPlanPage />} />
      <Route path="assign" element={<AssignPlanPage />} />
      <Route path="assign/:clientId" element={<AssignPlanPage />} />
      <Route path="*" element={<PlansViewPage />} />
    </Routes>
  );
};

export default App;
