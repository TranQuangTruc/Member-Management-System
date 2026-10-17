import React from "react";
import Button from "../Button/Button";
import "./ConfirmModal.css";
import WarningIcon from "../../assets/icons/Warning.svg";

type ConfirmModalProps = {
  open: boolean;
  message: string;
  type?: "warning" | "danger";
  onConfirm: () => void;
  onCancel: () => void;
  className?: string;
};

const ConfirmModal = ({
  open,
  message,
  type = "warning",
  onConfirm,
  onCancel,
  className = "",
}: ConfirmModalProps) => {
  if (!open) return null;

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div
        className={`confirm-modal ${className}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header chứa icon (màu cam cho warning, màu đỏ cho danger) */}
        <div className={`modal-header ${type}`}>
          <img 
            src={WarningIcon} 
            alt="warning icon" 
            className="modal-icon"
          />
        </div>

        {/* Nội dung thông báo và các nút hành động */}
        <div className="modal-body">
          <p className="modal-message">
            {message}
          </p>

          <div className="modal-actions">
            <Button
              text="Hủy"
              primary={false}
              onClick={onCancel}
              className="modal-cancel-button"
            />

            <Button
              text="Đồng ý"
              primary
              onClick={onConfirm}
              className={
                type === "danger"
                  ? "modal-danger-button"
                  : ""
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;