import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { emptyActivity } from "../../data/activities.mock";
import { useAuth } from "../../context/AuthContext";
import {
  createActivity,
  editActivity,
  getActivityById,
} from "../../services/activityService";
import type {
  ActivityMode,
  ActivityRecord,
  ActivityValues,
} from "../../types/typesActivity";
import ActivityForm from "./ActivityForm";
import ActivityNotice from "./ActivityNotice";
import { getStatus } from "./helpers";

// Cấp dữ liệu theo ID cho form chung của ba màn hình Activity (tải từ API).
const ActivityPage = ({ mode }: { mode: ActivityMode }) => {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activity, setActivity] = useState<ActivityRecord | null>(null);
  const [loading, setLoading] = useState(mode !== "create");

  // Xem / sửa: tải hoạt động theo ID
  useEffect(() => {
    if (mode === "create") return;
    const controller = new AbortController();
    setLoading(true);
    getActivityById(id, controller.signal)
      .then(setActivity)
      .catch((err) => {
        if (err.name === "AbortError") return;
        setActivity(null);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [id, mode]);

  // Gọi API thêm / cập nhật; trả lỗi (nếu có) để form hiển thị
  const handleSave = async (
    values: ActivityValues,
  ): Promise<string | undefined> => {
    try {
      if (mode === "create") {
        await createActivity(values, user?.fullName ?? "");
      } else {
        if (!activity) return "Hoạt động không còn tồn tại.";
        if (getStatus(activity) !== "upcoming")
          return "Chỉ có thể cập nhật hoạt động chưa diễn ra.";
        await editActivity(activity, values);
      }
    } catch (error) {
      return (error as Error).message; // activityService đã hiện toast lỗi
    }
    navigate("/activities", { replace: true });
    return undefined;
  };

  if (loading) return null;
  if (mode !== "create" && !activity) return <ActivityNotice />;
  if (mode === "edit" && activity && getStatus(activity) !== "upcoming") {
    return (
      <ActivityNotice
        title="Cập nhật hoạt động"
        message="Chỉ có thể cập nhật hoạt động chưa diễn ra."
        backTo={`/activities/${activity.id}`}
      />
    );
  }

  return (
    <ActivityForm
      key={`${id || "new"}-${mode}`}
      mode={mode}
      initialValues={activity ?? emptyActivity()}
      onSave={handleSave}
      onClose={() => navigate("/activities")}
      onParticipants={
        activity
          ? () => navigate(`/activities/${activity.id}/participants`)
          : undefined
      }
    />
  );
};

export default ActivityPage;
