import React from "react";
import EnterpriseForm from "./EnterpriseForm";
import { addEnterpriseCustomer } from "../../../services/apiEnterpriseCustomer";
import { EnterpriseFormValues } from "../../../types/typesCustomer";
import { toast } from "../../../utils/toast";
import { useSafeBack } from "../../../hooks/useSafeBack";

const EnterpriseCreate = () => {
  const goBack = useSafeBack("/customers/enterprise");
  const handleCreate = async (values: EnterpriseFormValues) => {
    const newCustomer = await addEnterpriseCustomer(values);
    if (!newCustomer) return;
    toast.success("Thêm khách hàng doanh nghiệp thành công!");
    goBack();
  };
  return <EnterpriseForm mode="create" onSubmit={handleCreate} />;
};

export default EnterpriseCreate;