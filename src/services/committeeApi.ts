import { CommitteeMemberFormState } from "../types/typesComittee";
import {
  appendFormData,
  mapApiToCommitteeForm,
  mapFormToCommitteeApi,
} from "../utils/mapper/commetteeMapper";

export const getCommittee = async (loginCode: string) => {
  const res = await fetch(`/api/Member/member/${loginCode}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });
  if (!res.ok) {
    throw new Error("Lấy thông tin BCH thất bại");
  }
  const data = await res.json();
  return mapApiToCommitteeForm(data);
};

export const addCommittee = async (
  committe: CommitteeMemberFormState,
  avatarFile: File | null
) => {
  console.log(1, committe);
  const committeFormData = mapFormToCommitteeApi(committe);
  console.log(2, committeFormData);
  const formData = new FormData();
  appendFormData(formData, committeFormData);
  if (avatarFile) {
    formData.append("avatarImage", avatarFile);
  }
  console.log(3, formData);
  const res = await fetch("/api/Member", {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    throw new Error("Thêm khách hàng thất bại");
  }
  const data = await res.json();
  console.log(4, data);
  console.log(5, mapApiToCommitteeForm(data));
  return mapApiToCommitteeForm(data);
};
