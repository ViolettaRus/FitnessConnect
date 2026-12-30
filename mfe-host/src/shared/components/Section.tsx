import React from "react";

interface SectionProps {
  title?: string;
  actions?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

const Section: React.FC<SectionProps> = ({
  title,
  actions,
  className = "",
  children,
}) => {
  return (
    <section className={`section${className ? ` ${className}` : ""}`}>
      {(title || actions) && (
        <div className="section__header">
          {title && <h2 className="section__title">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
};

export default Section;
