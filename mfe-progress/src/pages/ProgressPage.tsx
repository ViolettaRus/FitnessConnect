import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ProgressCharts,
  ProgressRecordsTable,
  ProgressSummary,
} from "../components/ProgressSections";
import { byDate, StoredProgressRecord } from "../shared/progress";
import { api, errorMessage } from "../../../shared/api";

const ProgressPage: React.FC = () => {
  const [records, setRecords] = useState<StoredProgressRecord[]>();
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    api<StoredProgressRecord[]>("/measurements", { signal: controller.signal })
      .then((data) => setRecords(data.sort(byDate)))
      .catch((failure) => { if (!controller.signal.aborted) setError(errorMessage(failure)); });
    return () => controller.abort();
  }, []);
  return (
    <div className="page">
      <div className="page__header">
        <h1 className="page__title">Прогресс</h1>
        <Link to="/me/progress/add" className="btn btn--primary btn--sm">
          + Добавить замер
        </Link>
      </div>

      {error && <p role="alert">{error}</p>}
      {!records && !error && <p role="status">Загрузка…</p>}
      {records && <>
        <ProgressSummary records={records} />
        <ProgressCharts records={records} />
        <ProgressRecordsTable records={records} />
      </>}
    </div>
  );
};

export default ProgressPage;
