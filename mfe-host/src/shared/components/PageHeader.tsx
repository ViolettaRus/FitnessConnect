import React from "react";

interface PageHeaderProps {
  title: string;
  actions?: React.ReactNode;
  children?: React.ReactNode;
}

const PageHeader: React.FC<PageHeaderProps> = ({ title, actions, children }) => {
  return (
    <header className="page__header">
      <h1 className="page__title">{title}</h1>
      {children}
      {actions && <div className="page__header-actions">{actions}</div>}
    </header>
  );
};

export default PageHeader;
