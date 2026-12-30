import React from "react";

type ButtonVariant = "primary" | "ghost" | "danger";
type ButtonSize = "md" | "sm" | "xs";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}) => {
  const sizeClass = size === "md" ? "" : ` btn--${size}`;
  const classes = `btn btn--${variant}${sizeClass}${className ? ` ${className}` : ""}`;

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
};

export default Button;
