import React, { lazy, useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation } from "react-router-dom";
import Layout from "./components/Layout";
import LoadingSpinner from "./components/LoadingSpinner";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import { getAuthSession, getDefaultRouteByRole, UserRole } from "./shared/auth";
import { selectAuthSession, signIn, signOut } from "./store/authSlice";
import { useAppDispatch, useAppSelector } from "./store/hooks";
import RemoteBoundary from "./components/RemoteBoundary";

const ProgressApp = lazy(() => import("mfeProgress/App"));
const CoachApp = lazy(() => import("mfeCoach/App"));
const MainApp = lazy(() => import("mfeMain/App"));
const PlanApp = lazy(() => import("mfePlan/App"));

const Remote = ({ children }: React.PropsWithChildren) => {
  const { pathname } = useLocation();
  return <RemoteBoundary key={pathname}>{children}</RemoteBoundary>;
};

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

const ProtectedRoute = ({ allowedRoles }: ProtectedRouteProps) => {
  const session = useAppSelector(selectAuthSession);

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(session.role)) {
    return <Navigate to={getDefaultRouteByRole(session.role)} replace />;
  }

  return <Outlet />;
};

const UnauthorizedOnlyRoute = () => {
  const session = useAppSelector(selectAuthSession);

  if (session) {
    return <Navigate to={getDefaultRouteByRole(session.role)} replace />;
  }

  return <Outlet />;
};

const RoleIndexRoute = () => {
  const session = useAppSelector(selectAuthSession);
  return <Navigate to={session ? getDefaultRouteByRole(session.role) : "/login"} replace />;
};

const App: React.FC = () => {
  const dispatch = useAppDispatch();
  const sessionId = useAppSelector(selectAuthSession)?.id;
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let activeRequest: AbortController | undefined;
    const refresh = () => {
      activeRequest?.abort();
      const request = new AbortController();
      activeRequest = request;
      getAuthSession(request.signal).then((session) => {
        if (request.signal.aborted) return;
        if (session) dispatch(signIn(session));
        else dispatch(signOut());
        setStatus("ready");
      }).catch(() => {
        if (!request.signal.aborted) setStatus("error");
      });
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") refresh();
    };
    refresh();
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      activeRequest?.abort();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [dispatch]);

  if (status === "loading") return <LoadingSpinner />;
  if (status === "error") return (
    <section className="page" role="alert">
      Не удалось проверить сессию.{" "}
      <button onClick={() => window.location.reload()}>Повторить</button>
    </section>
  );
  return (
    <BrowserRouter key={sessionId}>
        <Routes>
          {/* Auth routes — без layout */}
          <Route element={<UnauthorizedOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          {/* Основные маршруты — с layout */}
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Layout />}>
              <Route index element={<RoleIndexRoute />} />
              <Route path="dashboard" element={<Navigate to="/me" replace />} />

              <Route element={<ProtectedRoute allowedRoles={["client"]} />}>
                <Route path="home" element={<Remote><MainApp /></Remote>} />
                <Route path="me" element={<DashboardPage />} />
                <Route path="nutrition" element={<Navigate to="/me/nutrition" replace />} />
                <Route path="nutrition/add" element={<Navigate to="/me/nutrition/add" replace />} />
                <Route path="progress" element={<Navigate to="/me/progress" replace />} />
                <Route path="progress/add" element={<Navigate to="/me/progress/add" replace />} />
                <Route path="reports/*" element={<Remote><ProgressApp /></Remote>} />
                <Route path="me/nutrition/*" element={<Remote><ProgressApp /></Remote>} />
                <Route path="me/progress/*" element={<Remote><ProgressApp /></Remote>} />
                <Route path="me/trainer" element={<Remote><CoachApp /></Remote>} />
              </Route>

              <Route element={<ProtectedRoute allowedRoles={["coach"]} />}>
                <Route path="admin" element={<Remote><MainApp /></Remote>} />
                <Route path="coach/*" element={<Remote><CoachApp /></Remote>} />
                <Route path="chat/*" element={<Remote><CoachApp /></Remote>} />
                <Route path="client/*" element={<Remote><CoachApp /></Remote>} />
                <Route path="plans/*" element={<Remote><PlanApp /></Remote>} />
              </Route>

            </Route>
          </Route>

          <Route path="*" element={<RoleIndexRoute />} />
        </Routes>
    </BrowserRouter>
  );
};

export default App;
