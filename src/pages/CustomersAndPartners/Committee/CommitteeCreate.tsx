import CommitteeForm from "./CommitteeForm";
import { CommitteeMemberFormState } from "../../../types/typesCommittee";
import { addCommittee } from "../../../services/apiCommittee";
import { toast } from "../../../utils/toast";
import { useSafeBack } from "../../../hooks/useSafeBack";

// Trang thêm mới dùng form Ban chấp hành ở chế độ create.
const CommitteeCreate = () => {
  const goBack = useSafeBack("/customers");
  const handleCreate = async (
    values: CommitteeMemberFormState,
    avatarFile: File | null
  ) => {
    const newCommittee = await addCommittee(values, avatarFile);
    if (!newCommittee) return;
    toast.success("Thêm ban chấp hành thành công!");
    goBack();
  };
  return <CommitteeForm mode="create" onSubmit={handleCreate} />;
};

export default CommitteeCreate;