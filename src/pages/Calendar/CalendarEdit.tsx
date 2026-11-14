import React, { useEffect, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import styles from "./CalendarForm.module.css";
import ConfirmModal from "../../components/ConfirmModal/ConfirmModal";
import MeetingForm from "../../features/Calendar/MeetingForm/MeetingForm";
import { calendarRoutes, eventKindText } from "../../constants/meeting";
import {
  cancelMeeting,
  getAttendees,
  getMeetingById,
  updateMeeting,
} from "../../services/calendarService";
import { formFromMeeting, getMeetingStatus } from "../../utils/meeting";
import { toast } from "../../utils/toast";
import type {
  Attendee,
  Meeting,
  MeetingFormValues,
} from "../../types/typesMeeting";

/** Trang Chỉnh sửa lịch họp / lịch sự kiện (loại lấy theo dữ liệu của lịch) */
const CalendarEdit: React.FC = () => {
  const navigate = useNavigate();
  const { id = "" } = useParams();

  const [item, setItem] = useState<Meeting | null>(null);
  const [attendees, setAttendees] = useState<Attendee[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmOpen, setConfirmOpen] = useState(false);

  // Tải lịch + danh sách khách hàng
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    Promise.all([getMeetingById(id), getAttendees(controller.signal)])
      .then(([m, a]) => {
        setItem(m);
        setAttendees(a);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setItem(null);
        toast.error(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [id]);

  if (loading) return null;
  if (!item) return <p>Không tìm thấy lịch</p>;

  const listRoute = calendarRoutes[item.type].list;

  if (getMeetingStatus(item.start, item.end) === "ongoing") {
    return <Navigate to={listRoute} replace />;
  }

  const handleSubmit = async (values: MeetingFormValues) => {
    try {
      await updateMeeting(id, values, item);
    } catch {
      return; // apiMeeting đã hiện toast lỗi
    }
    navigate(listRoute);
  };

  // Hủy lịch: xác nhận rồi xóa
  const handleCancelMeeting = async () => {
    try {
      await cancelMeeting(id, item.title);
    } catch {
      setConfirmOpen(false); // apiMeeting đã hiện toast lỗi
      return;
    }
    setConfirmOpen(false);
    navigate(listRoute);
  };

  return (
    <div className={styles.page}>
      <div className={styles["page__card"]}>
        <MeetingForm
          mode="edit"
          kind={item.type}
          attendees={attendees}
          initialValues={formFromMeeting(item)}
          onSubmit={handleSubmit}
          onCancel={() => navigate(listRoute)}
          onCancelMeeting={() => setConfirmOpen(true)}
        />
      </div>

      <ConfirmModal
        open={confirmOpen}
        type="danger"
        message={eventKindText[item.type].cancelConfirm}
        onConfirm={handleCancelMeeting}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};

export default CalendarEdit;
