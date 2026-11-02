import { useLocation, useParams } from "react-router-dom";
import CommitteeForm from "./CommitteeForm";
import { useEffect, useState } from "react";
import { CommitteeMemberFormState } from "../../../types/typesComittee";
import CustomerNotFound from "../../../features/Customers/CustomerNotFound/CustomerNotFound";
import { getCommittee } from "../../../services/committeeApi";

// Hiển thị dữ liệu hội viên bằng form chung ở chế độ chỉ xem.
const CommitteeDetail = () => {
  const { loginCode } = useParams<{ loginCode: string }>();
  const location = useLocation();
  const [committee, setCommittee] = useState<CommitteeMemberFormState | null>(
    location.state?.committee ?? null
  );

  useEffect(() => {
    if (location.state?.committee) return;
    const handleDetail = async () => {
      try {
        if (loginCode) {
          const data = await getCommittee(loginCode);
          if (!data.loginCode) throw new Error("Ban chấp hành không tồn tại");
          setCommittee(data);
        }
      } catch (err) {
        console.log(err);
      }
    };
    handleDetail();
  }, [loginCode, location.state]);

  if (!committee) return <CustomerNotFound />;
  return (
    <CommitteeForm key={loginCode} mode="view" initialValues={committee} />
  );
};

export default CommitteeDetail;
