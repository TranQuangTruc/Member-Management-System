import React from "react";
import styles from "./Button.module.css";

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
  primary = true,
  className = "",
  hover = false,
}: ButtonProps) => {
  return (
    <button
      className={`
        ${styles.button}
        ${primary ? styles["button-primary"] : styles["button-outline"]}
        ${hover ? styles["button-hover"] : ""}
        ${className}
      `}
      onClick={onClick}
    >
      {text}
    </button>
  );
};

export default Button;