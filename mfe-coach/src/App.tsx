import React from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import CoachPage from "./pages/CoachPage";
import AddClientPage from "./pages/AddClientPage";
import ChatWithClientPage from "./pages/ChatWithClientPage";
import ClientProfilePage from "./pages/ClientProfilePage";
import ClientNutritionPage from "./pages/ClientNutritionPage";

const App: React.FC = () => {
  const { pathname } = useLocation();
  if (pathname === "/me/trainer" || pathname === "/me/trainer/") return <ChatWithClientPage />;
  const section = pathname.split("/")[1];

  return (
    <Routes>
      {section === "chat" ? (
        <>
          <Route index element={<CoachPage chatOnly />} />
          <Route path=":clientId" element={<ChatWithClientPage />} />
        </>
      ) : section === "client" ? (
        <>
          <Route path=":clientId" element={<ClientProfilePage />} />
          <Route path=":clientId/nutrition" element={<ClientNutritionPage />} />
        </>
      ) : (
        <>
          <Route index element={<CoachPage />} />
          <Route path="add" element={<AddClientPage />} />
        </>
      )}
      <Route path="*" element={<p className="page">Страница не найдена</p>} />
    </Routes>
  );
};

export default App;
