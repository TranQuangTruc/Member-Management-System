import { useParams } from "react-router-dom";
import { getCommitteeMember } from "../../../data/committee.mock";
import CommitteeForm from "./CommitteeForm";
import CustomerNotFound from "../../../features/Customers/CustomerNotFound/CustomerNotFound";

// Đọc hội viên theo ID và khởi tạo lại form khi chuyển sang hội viên khác.
const CommitteeEdit = () => {
  const { id } = useParams();
  const member = getCommitteeMember(id);
  if (!member) return <CustomerNotFound />;
  return (
    <CommitteeForm key={id} mode="edit" id={id} initialValues={member} />
  );
};

export default CommitteeEdit;
