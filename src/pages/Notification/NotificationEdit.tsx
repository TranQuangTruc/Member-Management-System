import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import styles from "./NotificationPage.module.css";
import Button from "../../components/Button/Button";
import { notificationRoutes } from "../../constants/notification";
const NotificationEdit: React.FC = () => {
  const navigate = useNavigate();
  const { id = "" } = useParams();

  return (
    <div className={styles.page}>
      <h1 className="h1">Chỉnh sửa thông báo</h1>
      <p role="status">Chức năng chỉnh sửa thông báo chưa được hỗ trợ.</p>
      <Button
        text="Xem chi tiết"
        onClick={() => navigate(notificationRoutes.detail(id))}
      />
    </div>
  );
};

export default NotificationEdit;
