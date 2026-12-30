import React from "react";

interface PageProps {
  className?: string;
  children: React.ReactNode;
}

const Page: React.FC<PageProps> = ({ className = "", children }) => {
  return <div className={`page${className ? ` ${className}` : ""}`}>{children}</div>;
};

export default Page;
