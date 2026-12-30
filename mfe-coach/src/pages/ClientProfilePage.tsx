import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, clientPath, displayDate, errorMessage } from "../../../shared/api";
import type { Client } from "../../../shared/api";
import { StatusBadge } from "../components/ClientCards";

interface ClientDetails {
  client: Client;
  profile: { age?: string; phone?: string; avatar?: string; photos?: string[]; questionnaire?: { experience?: string } };
  measurements: { date: string; weight: number; waist: number; bodyFat: number }[];
  reports: { id: string; title: string; dateFrom: string; dateTo: string }[];
  comments: { id: string; text: string }[];
}

export default function ClientProfilePage() {
  const { clientId = "" } = useParams();
  const path = clientPath(clientId);
  const [data, setData] = useState<ClientDetails>();
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [invitation, setInvitation] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    api<ClientDetails>(path, { signal: controller.signal }).then(setData)
      .catch((failure) => { if (!controller.signal.aborted) setError(errorMessage(failure)); });
    return () => controller.abort();
  }, [path]);

  const addComment = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!comment.trim() || pending) return;
    setPending(true);
    setError("");
    try {
      setData(await api<ClientDetails>(`${path}/comments`, { body: { text: comment } }));
      setComment("");
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setPending(false);
    }
  };

  const renewInvitation = async () => {
    setPending(true);
    setError("");
    try {
      const { invitation: code } = await api<{ invitation: string }>(`${path}/invitation`, { body: {} });
      setInvitation(code);
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setPending(false);
    }
  };

  if (!data) return <div className="page">{error ? <p role="alert">{error}</p> : <p role="status">Загрузка…</p>}</div>;
  const { client, profile, measurements, reports, comments } = data;
  const latest = measurements[measurements.length - 1];
  return (
    <div className="page">
      <div className="page__header">
        <Link className="btn-back" to="/coach">← К списку клиентов</Link>
        <h1 className="page__title">{client.name}</h1>
        <Link className="btn btn--ghost" to={`/chat/${client.id}`}>Написать</Link>
        <Link className="btn btn--primary" to={`/client/${client.id}/nutrition`}>Питание</Link>
      </div>
      <section className="section">
        {profile.avatar && <img src={profile.avatar} alt={`Аватар: ${client.name}`} width="96" />}
        <p>Цель: {client.goal}</p>
        <StatusBadge status={client.status} />
        <p>Следующая тренировка: {client.nextSession}</p>
        {!client.linked && <>
          <p>Аккаунт клиента ещё не подключён.</p>
          <button type="button" className="btn btn--ghost" disabled={pending} onClick={renewInvitation}>Выпустить новый код</button>
          {invitation && <p>Одноразовый код: <code>{invitation}</code></p>}
        </>}
        {profile.age && <p>Возраст: {profile.age}</p>}
        {profile.phone && <p>Телефон: {profile.phone}</p>}
        {profile.questionnaire?.experience && <p>Опыт тренировок: {profile.questionnaire.experience}</p>}
      </section>
      <section className="section">
        <h2>Фотографии клиента</h2>
        {profile.photos?.length
          ? profile.photos.map((photo, index) => <img src={photo} key={index} alt={`Фото клиента ${index + 1}`} width="160" />)
          : <p>Фотографий пока нет</p>}
      </section>
      <section className="section">
        <h2>Последние замеры</h2>
        {latest ? <p>{displayDate(latest.date)}: {latest.weight} кг, талия {latest.waist} см, жир {latest.bodyFat}%</p>
          : <p>Замеров пока нет</p>}
      </section>
      <section className="section">
        <h2>Отчёты клиента</h2>
        {reports.length ? <ul>{reports.map((report) =>
          <li key={report.id}>{report.title}: {displayDate(report.dateFrom)}–{displayDate(report.dateTo)}</li>)}</ul>
          : <p>Отчётов пока нет</p>}
      </section>
      <section className="section">
        <h2>Комментарии тренера</h2>
        <form onSubmit={addComment}>
          <label className="form__group">
            <span>Комментарий</span>
            <textarea className="form__input" value={comment} maxLength={2000}
              onChange={(event) => setComment(event.target.value)} />
          </label>
          <button className="btn btn--primary" disabled={pending || !comment.trim()}>Добавить</button>
        </form>
        {error && <p role="alert">{error}</p>}
        {comments.map((item) => <p key={item.id}>{item.text}</p>)}
      </section>
    </div>
  );
}
