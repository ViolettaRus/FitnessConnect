import React from "react";

import type { Message, UserRole } from "../../../shared/api";

interface ChatHeaderProps {
  target: string;
  onBack: () => void;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({ target, onBack }) => (
  <div className="page__header">
    <button className="btn-back" onClick={onBack}>
      &larr; Назад
    </button>
    <div className="chat-header__info">
      <div className="chat-header__avatar">{target[0]}</div>
      <div>
        <h1 className="chat-header__name">{target}</h1>
      </div>
    </div>
  </div>
);

interface ChatMessagesProps {
  messages: Message[];
  role: UserRole;
  bottomRef: React.RefObject<HTMLDivElement>;
}

export const ChatMessages: React.FC<ChatMessagesProps> = ({
  messages,
  role,
  bottomRef,
}) => (
  <div className="chat-messages">
    {messages.map((message) => (
      <div
        key={message.id}
        className={`chat-message ${
          message.sender === role ? "chat-message--own" : ""
        }`}
      >
        <div className="chat-message__bubble">
          <p>{message.text}</p>
          <span className="chat-message__time">
            {new Date(message.createdAt).toLocaleString("ru-RU")}
          </span>
        </div>
      </div>
    ))}
    <div ref={bottomRef} />
  </div>
);

interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onKeyDown: (event: React.KeyboardEvent) => void;
  onSend: () => void;
  pending: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  value,
  onChange,
  onKeyDown,
  onSend,
  pending,
}) => (
  <div className="chat-input-area">
    <textarea
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onKeyDown={onKeyDown}
      placeholder="Написать сообщение..."
      aria-label="Сообщение"
      maxLength={2000}
      className="chat-input"
      rows={1}
    />
    <button className="btn btn--primary chat-send-btn" onClick={onSend} disabled={pending || !value.trim()}>
      Отправить
    </button>
  </div>
);
