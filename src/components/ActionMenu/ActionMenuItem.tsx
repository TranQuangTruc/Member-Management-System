import React from "react";

type ActionMenuItemProps = {
  label: string;
  variant?: "primary" | "secondary";
  danger?: boolean;
  onClick: () => void;
};

const ActionMenuItem: React.FC<ActionMenuItemProps> = ({
  label,
  variant = "primary",
  danger = false,
  onClick,
}) => {
  return (
    <button
      type="button"
      className={`action-menu__item action-menu__item--${variant} ${
        danger ? "action-menu__item--danger" : ""
      }`}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
    >
      {label}
    </button>
  );
};

export default ActionMenuItem;
