import React from "react";
import "./ActionButton.css";

import addIcon from "../../assets/icons/u_plus.svg";
import uploadIcon from "../../assets/icons/Vector.svg";
import exportIcon from "../../assets/icons/Component2.svg";
import deleteIcon from "../../assets/icons/material-symbols_delete-outline.svg";

export type ActionType = "add" | "upload" | "export" | "delete";

type ActionButtonProps = {
  type: ActionType;
  text?: string;
  onClick?: () => void;
  className?: string;
};

const actionConfig: Record<
  ActionType,
  {
    icon: string;
    text: string;
  }
> = {
  add: {
    icon: addIcon,
    text: "Thêm mới",
  },

  upload: {
    icon: uploadIcon,
    text: "Tải file lên",
  },

  export: {
    icon: exportIcon,
    text: "Xuất file (.csv)",
  },

  delete: {
    icon: deleteIcon,
    text: "Xóa",
  },
};

const ActionButton: React.FC<ActionButtonProps> = ({
  type,
  text,
  onClick,
  className = "",
}) => {
  const action = actionConfig[type];

  return (
    <button
      type="button"
      className={`action-button action-button--${type} ${className}`}
      onClick={onClick}
    >
      <img src={action.icon} alt="" className="action-button__icon" />

      <span className="action-button__text">{text ?? action.text}</span>
    </button>
  );
};

export default ActionButton;
