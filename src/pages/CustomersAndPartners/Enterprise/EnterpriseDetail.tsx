import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import CustomerNotFound from "../../../features/Customers/CustomerNotFound/CustomerNotFound";
import { getEnterpriseValues } from "../../../data/customers.mock";
import EnterpriseForm from "./EnterpriseForm";
import { getEnterpriseCustomer } from "../../../services/enterpriseCustomerApi";
import { EnterpriseFormValues } from "../../../types/typesCustomer";

// Trang xem chi tiết khách hàng theo id trên URL; không có dữ liệu thì hiện màn hình không tìm thấy.
const EnterpriseDetail = () => {
  const [value, setValue] = useState<EnterpriseFormValues | null>(null);
  const { id } = useParams();
  useEffect(() => {
    const handleGetValue = async () => {
      try {
        if (id) {
          const data = await getEnterpriseCustomer(id);
          if (!data) {
            return;
          }
          setValue(data);
        }
      } catch (err) {
        console.log(err);
      }
    };
    handleGetValue();
  }, [id]);
  if (!value) return <CustomerNotFound />;
  return <EnterpriseForm key={id} mode="view" id={id} initialValues={value} />;
};

export default EnterpriseDetail;
