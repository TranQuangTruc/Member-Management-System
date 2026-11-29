import { useLocation, useParams } from "react-router-dom";
import CommitteeForm from "./CommitteeForm";
import { useEffect, useState } from "react";
import { CommitteeMemberFormState } from "../../../types/typesCommittee";
import CustomerNotFound from "../../../features/Customers/CustomerNotFound/CustomerNotFound";
import { getCommittee } from "../../../services/apiCommittee";
import { isAbortError } from "../../../services/apiHelper";
import { toast } from "../../../utils/toast";

// Hiển thị dữ liệu hội viên bằng form chung ở chế độ chỉ xem.
const CommitteeDetail = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const [committee, setCommittee] = useState<CommitteeMemberFormState | null>(
    location.state?.committee ?? null,
  );

  useEffect(() => {
    if (location.state?.committee) return;
    const handleDetail = async () => {
      try {
        if (id) {
          const data = await getCommittee(id);
          if (!data.loginCode) throw new Error("Ban chấp hành không tồn tại");
          setCommittee(data);
        }
      } catch (err) {
        if (isAbortError(err)) return;
        console.log(err);
        toast.error(
          err instanceof Error
            ? err.message
            : "Không thể tải thông tin ban chấp hành.",
        );
      }
    };
    handleDetail();
  }, [id, location.state]);

  if (!committee) return <CustomerNotFound />;
  return <CommitteeForm key={id} mode="view" initialValues={committee} />;
};

export default CommitteeDetail;
