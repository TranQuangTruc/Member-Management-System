import React from "react";
import "./Button.css";

type ButtonProps = {
  text: string;
  onClick?: () => void;
  primary?: boolean;
  className?: string;
  hover?: boolean;
};

const Button = ({
  text,
  onClick,
  primary = false,
  className = "",
  hover = false,
}: ButtonProps) => {
  return (
    <button
      className={`
        button
        ${primary ? "button-primary" : "button-outline"}
        ${hover ? "button-hover" : ""}
        ${className}
      `}
      onClick={onClick}
    >
      {text}
    </button>
  );
};

export default Button;