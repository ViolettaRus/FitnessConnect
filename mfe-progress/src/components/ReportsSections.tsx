import React from "react";
import { Link } from "react-router-dom";
import { displayDate, localDate } from "../../../shared/api";
import { byDate, formatDelta, StoredProgressRecord } from "../shared/progress";
import { MacroSummary } from "./NutritionSections";

export interface Report {
  id: string;
  title: string;
  dateFrom: string;
  dateTo: string;
  type: string;
  createdAt: string;
  measurements: StoredProgressRecord[];
  nutrition: { calories: number; protein: number; fat: number; carbs: number };
}

interface ReportsGridProps {
  reports: Report[];
}

export const ReportsGrid: React.FC<ReportsGridProps> = ({ reports }) => (
  <div className="report-grid">
    {reports.map((report) => (
      <Link key={report.id} to={`/reports/${report.id}`} className="report-card">
        <div className="report-card__type">{report.type}</div>
        <h3 className="report-card__title">{report.title}</h3>
        <p className="report-card__period">{displayDate(report.dateFrom)}–{displayDate(report.dateTo)}</p>
        <div className="report-card__footer">
          <span>Создан: {displayDate(localDate(new Date(report.createdAt)))}</span>
          <span className="report-card__arrow">→</span>
        </div>
      </Link>
    ))}
  </div>
);

export const ReportNutritionSummary: React.FC<{ nutrition: Report["nutrition"] }> = ({ nutrition }) => (
  <section className="section">
    <h2 className="section__title">Питание за период</h2>
    <MacroSummary {...nutrition} />
  </section>
);

interface ReportMeasurementsTableProps {
  records: StoredProgressRecord[];
}

const formatDeltaCell = (start: number, end: number, unit: string) => {
  const { value, tone } = formatDelta(end, start, unit);
  return <td className={`delta delta--${tone}`}>{value.trim()}</td>;
};

export const ReportMeasurementsTable: React.FC<ReportMeasurementsTableProps> = ({
  records,
}) => {
  if (records.length === 0) {
    return (
      <section className="section">
        <h2 className="section__title">Замеры тела</h2>
        <p>Нет замеров за выбранный период. Добавьте замеры в разделе «Прогресс».</p>
      </section>
    );
  }

  const ordered = [...records].sort(byDate);
  const first = ordered[0];
  const last = ordered[ordered.length - 1];

  const rows: { key: string; label: string; start: number | null; end: number | null; unit?: string }[] = [
    { key: "weight", label: "Вес (кг)", start: first.weight, end: last.weight, unit: "кг" },
    { key: "height", label: "Рост (см)", start: first.height, end: last.height },
    { key: "bodyFat", label: "Жир (%)", start: first.bodyFat, end: last.bodyFat, unit: "%" },
    { key: "chest", label: "Грудь (см)", start: first.chest, end: last.chest, unit: "см" },
    { key: "waist", label: "Талия (см)", start: first.waist, end: last.waist, unit: "см" },
    { key: "hips", label: "Бёдра (см)", start: first.hips, end: last.hips, unit: "см" },
    { key: "arm", label: "Рука (см)", start: first.arm, end: last.arm, unit: "см" },
    { key: "leg", label: "Нога (см)", start: first.leg, end: last.leg, unit: "см" },
  ];

  return (
    <section className="section">
      <h2 className="section__title">Замеры тела</h2>
      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Параметр</th>
              <th>Начало периода</th>
              <th>Конец периода</th>
              <th>Изменение</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key}>
                <td>{row.label}</td>
                <td>{row.start ?? "—"}</td>
                <td>{row.end ?? "—"}</td>
                {row.start !== null && row.end !== null && ordered.length > 1
                  ? formatDeltaCell(row.start, row.end, row.unit ?? "")
                  : <td>—</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
