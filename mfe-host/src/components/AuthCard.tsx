import React from "react";
import { Link } from "react-router-dom";

interface AuthCardProps {
  title: string;
  subtitle?: string;
  footerText: string;
  footerLinkText: string;
  footerLinkTo: string;
  secondaryFooterLinkText?: string;
  secondaryFooterLinkTo?: string;
  showLogo?: boolean;
  wide?: boolean;
  variant?: "default" | "compact" | "registration";
  children: React.ReactNode;
}

const AuthCard: React.FC<AuthCardProps> = ({
  title,
  subtitle,
  footerText,
  footerLinkText,
  footerLinkTo,
  secondaryFooterLinkText,
  secondaryFooterLinkTo,
  showLogo = true,
  wide = false,
  variant = "default",
  children,
}) => (
  <div
    className={`auth-page${
      variant === "compact" || variant === "registration" ? " auth-page--compact" : ""
    }`}
  >
    <div
      className={`auth-card${wide ? " auth-card--wide" : ""}${
        variant === "compact" ? " auth-card--compact" : ""
      }${variant === "registration" ? " auth-card--registration" : ""}`}
    >
      <div className="auth-card__header">
        {showLogo && <span className="auth-card__logo">FitnessConnect</span>}
        <h1 className="auth-card__title">{title}</h1>
        {subtitle && <p className="auth-card__subtitle">{subtitle}</p>}
      </div>

      {children}

      <p className="auth-card__footer">
        {footerText}{" "}
        <Link to={footerLinkTo} className="auth-card__link">
          {footerLinkText}
        </Link>
      </p>
      {secondaryFooterLinkText && secondaryFooterLinkTo && (
        <p className="auth-card__secondary-footer">
          <Link to={secondaryFooterLinkTo} className="auth-card__link">
            {secondaryFooterLinkText}
          </Link>
        </p>
      )}
    </div>
  </div>
);

export default AuthCard;
