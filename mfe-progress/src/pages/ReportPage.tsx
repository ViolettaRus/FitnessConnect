import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Report, ReportMeasurementsTable, ReportNutritionSummary } from "../components/ReportsSections";
import { ProgressCharts } from "../components/ProgressSections";
import { api, displayDate, errorMessage } from "../../../shared/api";

export default function ReportPage() {
  const { id = "" } = useParams();
  const [report, setReport] = useState<Report>();
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    api<Report>(`/reports/${encodeURIComponent(id)}`, { signal: controller.signal }).then(setReport)
      .catch((failure) => { if (!controller.signal.aborted) setError(errorMessage(failure)); });
    return () => controller.abort();
  }, [id]);

  return (
    <div className="page">
      <div className="page__header">
        <Link className="btn-back" to="/reports">← К отчётам</Link>
        <h1 className="page__title">{report?.title ?? "Отчёт"}</h1>
        {report && <button className="btn btn--ghost btn--sm" onClick={() => window.print()}>Печать / PDF</button>}
      </div>
      {error && <p role="alert">{error}</p>}
      {!report && !error && <p role="status">Загрузка…</p>}
      {report && (
        <div className="report-detail">
          <p>{displayDate(report.dateFrom)}–{displayDate(report.dateTo)}</p>
          <ProgressCharts records={report.measurements} title="Графики по данным отчёта" />
          <ReportNutritionSummary nutrition={report.nutrition} />
          <ReportMeasurementsTable records={report.measurements} />
        </div>
      )}
    </div>
  );
}
