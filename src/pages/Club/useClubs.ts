import { useEffect, useState } from "react";
import { getClubs } from "../../services/apiClub";
import type { ClubRecord } from "../../types/typesClub";
import { mapApiToFormClub } from "../../utils/mapper/mapperClub";
import { toast } from "../../utils/toast";

// Dùng cùng nguồn API cho danh sách, chi tiết và kiểm tra mã khi thêm Club.
export const useClubs = (enabled = true) => {
  const [clubs, setClubs] = useState<ClubRecord[]>([]);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setClubs([]);
    setError("");
    setLoading(enabled);
    if (!enabled) return;
    // Bỏ kết quả cũ và hủy GET khi rời trang.
    const load = async () => {
      try {
        const records = await getClubs(controller.signal);
        if (!controller.signal.aborted) setClubs(records.map(mapApiToFormClub));
      } catch (requestError) {
        if (!controller.signal.aborted) {
          const message = requestError instanceof Error ? requestError.message : "Không thể tải câu lạc bộ.";
          setError(message);
          toast.error(message);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };
    void load();
    return () => controller.abort();
  }, [enabled]);

  return { clubs, loading, error };
};
