import React from "react";
import { buildProgressSummary, byDate } from "../shared/progress";
import type { StoredProgressRecord } from "../shared/progress";
import { displayDate } from "../../../shared/api";

interface ProgressSummaryProps {
  records: StoredProgressRecord[];
}

export const ProgressSummary: React.FC<ProgressSummaryProps> = ({ records }) => {
  const deltas = buildProgressSummary(records);

  return (
    <div className="progress-summary">
      {deltas.map((delta) => (
        <div key={delta.label} className="progress-delta">
          <span className="progress-delta__label">{delta.label}</span>
          <span
            className={`progress-delta__value progress-delta__value--${
              delta.tone ?? "good"
            }`}
          >
            {delta.value}
          </span>
          <span className="progress-delta__period">{delta.period}</span>
        </div>
      ))}
    </div>
  );
};

type ChartMetric = "weight" | "waist" | "bodyFat";

interface ChartConfig {
  key: ChartMetric;
  label: string;
  unit: string;
}

const chartConfigs: ChartConfig[] = [
  { key: "weight", label: "Вес", unit: "кг" },
  { key: "waist", label: "Талия", unit: "см" },
  { key: "bodyFat", label: "Жировая масса", unit: "%" },
];

const getChartPoints = (values: number[]) => {
  const [min, max] = values.reduce(([low, high], value) =>
    [Math.min(low, value), Math.max(high, value)], [values[0], values[0]]);
  const range = max - min || 1;
  return values.map((value, index) => ({
    x: values.length === 1 ? 160 : 20 + (index / (values.length - 1)) * 280,
    y: 130 - ((value - min) / range) * 90,
  }));
};

interface ProgressChartsProps {
  records: StoredProgressRecord[];
  title?: string;
}

export const ProgressCharts: React.FC<ProgressChartsProps> = ({
  records,
  title = "Динамика параметров",
}) => {
  const orderedRecords = [...records].sort(byDate);
  const charts = chartConfigs.map((chart) => ({
    ...chart,
    observations: orderedRecords.flatMap((record) => {
      const value = record[chart.key];
      return value === null ? [] : [{ record, value }];
    }),
  })).filter((chart) => chart.observations.length > 0);

  if (charts.length === 0) {
    return (
      <section className="section">
        <h2 className="section__title">{title}</h2>
        <p className="page__date">Добавьте замеры, чтобы увидеть графики динамики.</p>
      </section>
    );
  }

  return (
    <section className="section">
      <h2 className="section__title">{title}</h2>
      <div className="charts-grid">
        {charts.map((chart) => {
          const points = getChartPoints(chart.observations.map(({ value }) => value));
          return (
          <div key={chart.key} className="chart-card">
            <div className="chart-card__header">
              <span className="chart-card__title">{chart.label}</span>
              <span className="chart-card__value">
                {chart.observations[chart.observations.length - 1].value} {chart.unit}
              </span>
            </div>
            <svg className="line-chart" viewBox="0 0 320 160" role="img">
              <title>{chart.label}</title>
              <line x1="20" y1="130" x2="300" y2="130" className="line-chart__axis" />
              <line x1="20" y1="40" x2="20" y2="130" className="line-chart__axis" />
              <polyline
                className="line-chart__line"
                points={points.map(({ x, y }) => `${x},${y}`).join(" ")}
              />
              {chart.observations.map(({ record }, index) => {
                const point = points[index];

                return (
                  <g key={record.id}>
                    <circle cx={point.x} cy={point.y} r="4" className="line-chart__dot" />
                    <text x={point.x} y="150" className="line-chart__label">
                      {displayDate(record.date)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          );
        })}
      </div>
    </section>
  );
};

interface ProgressRecordsTableProps {
  records: StoredProgressRecord[];
}

export const ProgressRecordsTable: React.FC<ProgressRecordsTableProps> = ({
  records,
}) => (
  <section className="section">
    <h2 className="section__title">История замеров</h2>
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            <th>Дата</th>
            <th>Возраст</th>
            <th>Вес (кг)</th>
            <th>Рост (см)</th>
            <th>Жир (%)</th>
            <th>Грудь (см)</th>
            <th>Талия (см)</th>
            <th>Бёдра (см)</th>
            <th>Рука (см)</th>
            <th>Нога (см)</th>
          </tr>
        </thead>
        <tbody>
          {records.map((record) => (
            <tr key={record.id}>
              <td>{displayDate(record.date)}{record.source === "questionnaire" && " · Из анкеты"}</td>
              <td>{record.age ?? "—"}</td>
              <td>{record.weight ?? "—"}</td>
              <td>{record.height ?? "—"}</td>
              <td>{record.bodyFat ?? "—"}</td>
              <td>{record.chest ?? "—"}</td>
              <td>{record.waist ?? "—"}</td>
              <td>{record.hips ?? "—"}</td>
              <td>{record.arm ?? "—"}</td>
              <td>{record.leg ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </section>
);
