import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Report, ReportsGrid } from "../components/ReportsSections";

import { api, errorMessage } from "../../../shared/api";

const AllReportsPage: React.FC = () => {
  const [reports, setReports] = useState<Report[]>();
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    api<Report[]>("/reports", { signal: controller.signal }).then(setReports)
      .catch((failure) => { if (!controller.signal.aborted) setError(errorMessage(failure)); });
    return () => controller.abort();
  }, []);

  return (
    <div className="page">
      <div className="page__header">
        <h1 className="page__title">Все отчёты</h1>
        <Link to="/reports/add" className="btn btn--primary btn--sm">
          Создать отчёт
        </Link>
      </div>

      {error && <p role="alert">{error}</p>}
      {!reports && !error && <p role="status">Загрузка…</p>}
      {reports && (reports.length ? <ReportsGrid reports={reports} /> : <p>Отчётов пока нет</p>)}
    </div>
  );
};

export default AllReportsPage;
