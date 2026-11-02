import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import CustomerNotFound from "../../../features/Customers/CustomerNotFound/CustomerNotFound";
import IndividualForm from "./IndividualForm";
import { IndividualFormValues } from "../../../types/typesCustomer";
import {
  getIndividualCustomer,
  putIndividualCustomer,
} from "../../../services/individualCustomerApi";

// Trang chỉnh sửa khách hàng cá nhân theo loginCode trên URL; không có dữ liệu thì hiện màn hình không tìm thấy.
const IndividualEdit = () => {
  const { loginCode } = useParams<{ loginCode: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [customer, setCustomer] = useState<IndividualFormValues | null>(
    location.state?.customer ?? null
  );

  useEffect(() => {
    if (location.state?.customer) return;
    const handleLoadCustomer = async () => {
      try {
        if (loginCode) {
          const data = await getIndividualCustomer(loginCode);
          if (!data) return;
          setCustomer(data);
        }
      } catch (err) {
        console.log(err);
      }
    };
    handleLoadCustomer();
  }, [loginCode, location.state]);

  const handleEdit = async (value: IndividualFormValues) => {
    try {
      const data = await putIndividualCustomer(value);
      if (!data) {
        return;
      }
      navigate(`/customers/individual/${loginCode}`, {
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
    <IndividualForm
      key={loginCode}
      mode="edit"
      initialValues={customer}
      onSubmit={handleEdit}
    />
  );
};

export default IndividualEdit;
