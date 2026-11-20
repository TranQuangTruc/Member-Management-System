import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./NotificationPage.module.css";
import NotificationForm from "../../features/Notification/NotificationForm/NotificationForm";
import { notificationRoutes } from "../../constants/notification";
import { getNotificationRecipients } from "../../services/notificationRecipientService";
import { createNotification } from "../../services/notificationService";
import { useAuth } from "../../context/AuthContext";
import Button from "../../components/Button/Button";
import { toast } from "../../utils/toast";
import type { Attendee } from "../../types/typesMeeting";
import type { NotificationFormValues } from "../../types/typesNotification";

/** Trang Thêm thông báo mới */
const NotificationCreate: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  // Danh sách khách hàng để chọn người nhận
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    getNotificationRecipients(controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) setAttendees(items);
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) {
          setError(reason instanceof Error ? reason.message : "Không thể tải người nhận.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [attempt]);

  // Gửi xong quay về danh sách
  const handleSubmit = async (values: NotificationFormValues) => {
    await createNotification(values, user?.fullName ?? "");
    toast.success("Đã tạo thông báo.");
    navigate(notificationRoutes.list);
  };

  return (
    <div className={styles.page}>
      {loading ? <p role="status">Đang tải danh sách người nhận...</p> : error ? (
        <>
          <p role="alert">{error}</p>
          <Button text="Thử lại" onClick={() => setAttempt((value) => value + 1)} />
          <Button text="Quay lại" primary={false} onClick={() => navigate(notificationRoutes.list)} />
        </>
      ) : <NotificationForm
        mode="create"
        attendees={attendees}
        onSubmit={handleSubmit}
        onCancel={() => navigate(notificationRoutes.list)}
      />}
    </div>
  );
};

export default NotificationCreate;
