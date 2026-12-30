import React from "react";
import { useLocation } from "react-router-dom";
import HomePage from "./pages/HomePage";
import AdminPage from "./pages/AdminPage";

const App: React.FC = () => {
  const { pathname } = useLocation();
  return /^\/admin\/?$/.test(pathname) ? <AdminPage /> : <HomePage />;
};

export default App;
