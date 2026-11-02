import React from "react";
import { useParams } from "react-router-dom";
import CustomerNotFound from "../../../features/Customers/CustomerNotFound/CustomerNotFound";
import { getIndividualValues } from "../../../data/customers.mock";
import IndividualForm from "./IndividualForm";

// Trang xem chi tiết khách hàng cá nhân theo loginCode trên URL; không có dữ liệu thì hiện màn hình không tìm thấy.
const IndividualDetail = () => {
  const { loginCode } = useParams<{ loginCode: string }>();
  const values = getIndividualValues(loginCode);

  if (!values) return <CustomerNotFound />;

  return (
    <IndividualForm
      key={loginCode}
      mode="view"
      initialValues={values}
    />
  );
};

export default IndividualDetail;
