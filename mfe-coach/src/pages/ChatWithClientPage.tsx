import React, { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ChatHeader,
  ChatInput,
  ChatMessages,
} from "../components/ChatSections";
import { api, clientPath, errorMessage } from "../../../shared/api";
import type { Message, UserRole } from "../../../shared/api";

interface Conversation {
  target: string;
  role: UserRole;
  messages: Message[];
}

const ChatWithClientPage: React.FC = () => {
  const { clientId } = useParams<{ clientId: string }>();
  const navigate = useNavigate();
  const path = clientId ? `${clientPath(clientId)}/chat` : "/my-chat";
  const [conversation, setConversation] = useState<Conversation | null>();
  const [input, setInput] = useState("");
  const [invitation, setInvitation] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    api<Conversation | null>(path, { signal: controller.signal }).then(setConversation)
      .catch((failure) => { if (!controller.signal.aborted) setError(errorMessage(failure)); });
    return () => controller.abort();
  }, [path]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversation?.messages.length]);

  const updateConversation = async (send: boolean) => {
    if (pending || (send && !input.trim())) return;
    setPending(true);
    setError("");
    try {
      setConversation(await api<Conversation | null>(path, send ? { body: { text: input } } : {}));
      if (send) setInput("");
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setPending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void updateConversation(true);
    }
  };

  const acceptInvitation = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!invitation.trim() || pending) return;
    setPending(true);
    setError("");
    try {
      await api("/my-invitation", { body: { invitation } });
      setConversation(await api<Conversation | null>(path));
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="page chat-page">
      {error && <p role="alert">{error}</p>}
      {conversation === undefined && !error && <p role="status">Загрузка…</p>}
      {conversation === null && (
        <form className="form" onSubmit={acceptInvitation}>
          <h1>Подключить тренера</h1>
          <label className="form__group">
            <span>Код приглашения</span>
            <input className="form__input" value={invitation} onChange={(event) => setInvitation(event.target.value)} />
          </label>
          <button className="btn btn--primary" disabled={pending || !invitation.trim()}>Подключить</button>
          <button className="btn btn--ghost" type="button" disabled={pending} onClick={() => updateConversation(false)}>Обновить</button>
        </form>
      )}
      {conversation && <>
      <ChatHeader target={conversation.target} onBack={() => navigate(clientId ? "/chat" : "/me")} />
      <button className="btn btn--ghost" disabled={pending} onClick={() => updateConversation(false)}>Обновить сообщения</button>
      <ChatMessages messages={conversation.messages} role={conversation.role} bottomRef={bottomRef} />
      <ChatInput
        value={input}
        onChange={setInput}
        onKeyDown={handleKeyDown}
        onSend={() => updateConversation(true)}
        pending={pending}
      />
      </>}
    </div>
  );
};

export default ChatWithClientPage;
