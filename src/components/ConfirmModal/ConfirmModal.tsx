import React, { useEffect, useId, useRef } from "react";
import Button from "../Button/Button";
import styles from "./ConfirmModal.module.css";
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
  const modalRef = useRef<HTMLDivElement>(null);
  const messageId = useId();

  useEffect(() => {
    if (!open) return;

    const trigger = document.activeElement;
    modalRef.current?.querySelector<HTMLButtonElement>("button")?.focus();

    return () => {
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus();
    };
  }, [open]);

  // Giữ focus trong popup; Escape chỉ thực hiện thao tác hủy.
  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      onCancel();
    } else if (event.key === "Tab") {
      const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)");
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      const boundary = event.shiftKey ? first : last;
      if (document.activeElement === boundary) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    }
  };

  if (!open) return null;

  return (
    <div className={styles["modal-overlay"]} onClick={onCancel}>
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={messageId}
        className={`${styles["confirm-modal"]} ${className}`}
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {/* Header chứa icon (màu cam cho warning, màu đỏ cho danger) */}
        <div className={`${styles["modal-header"]} ${styles[type]}`}>
          <img
            src={WarningIcon}
            alt="warning icon"
            className={styles["modal-icon"]}
          />
        </div>

        {/* Nội dung thông báo và các nút hành động */}
        <div className={styles["modal-body"]}>
          <p id={messageId} className={styles["modal-message"]}>{message}</p>

          <div className={styles["modal-actions"]}>
            <Button
              text="Hủy"
              primary={false}
              onClick={onCancel}
              className={styles["modal-cancel-button"]}
            />

            <Button
              text="Đồng ý"
              primary
              onClick={onConfirm}
              className={type === "danger" ? styles["modal-danger-button"] : ""}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
