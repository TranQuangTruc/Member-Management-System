import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import CustomerNotFound from "../../../features/Customers/CustomerNotFound/CustomerNotFound";
import EnterpriseForm from "./EnterpriseForm";
import { EnterpriseFormValues } from "../../../types/typesCustomer";
import {
  getEnterpriseCustomer,
  putEnterpriseCustomer,
} from "../../../services/enterpriseCustomerApi";

// Trang chỉnh sửa khách hàng theo loginCode trên URL; không có dữ liệu thì hiện màn hình không tìm thấy.
const EnterpriseEdit = () => {
  const { loginCode } = useParams<{ loginCode: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [customer, setCustomer] = useState<EnterpriseFormValues | null>(
    location.state?.customer ?? null
  );

  useEffect(() => {
    if (location.state?.customer) return;
    const handleLoadCustomer = async () => {
      try {
        if (loginCode) {
          const data = await getEnterpriseCustomer(loginCode);
          if (!data) return;
          setCustomer(data);
        }
      } catch (err) {
        console.log(err);
      }
    };
    handleLoadCustomer();
  }, [loginCode, location.state]);

  const handleEdit = async (value: EnterpriseFormValues) => {
    try {
      const data = await putEnterpriseCustomer(value);
      if (!data) {
        return;
      }
      navigate(`/customers/enterprise/${loginCode}`, {
        replace: true,
        state: {
          customer: value,
        },
      });
    } catch (err) {
      console.log(err);
    }
  };

  if (!customer) return <CustomerNotFound />;
  return (
    <EnterpriseForm
      key={loginCode}
      mode="edit"
      initialValues={customer}
      onSubmit={handleEdit}
    />
  );
};

export default EnterpriseEdit;
