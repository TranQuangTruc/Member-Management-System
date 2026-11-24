import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import CustomerNotFound from "../../../features/Customers/CustomerNotFound/CustomerNotFound";
import PartnerForm from "./PartnerForm";
import {
  extractAdditionalContacts,
  mapPartnerToForm,
} from "../../../utils/mapper/mapperPartner";
import { getPartnerByCode } from "../../../services/apiPartner";
import type { Partner } from "../../../types/typesPartner";
import styles from "./PartnerForm.module.css";

// Trang xem chi tiết đối tác theo mã đăng nhập.
const PartnerDetail = () => {
  // Trang hiển thị thông tin chi tiết của đối tác ở chế độ view.
  const { id } = useParams<{ id: string }>();
  const [partner, setPartner] = useState<Partner | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    // Tải dữ liệu chi tiết của đối tác từ API theo id.
    if (!id) return;
    let active = true;
    setLoading(true);

    getPartnerByCode(id)
      .then((data) => {
        if (!active || !data) return;
        setPartner(data);
      })
      .catch((err) => {
        console.error("Lỗi tải thông tin chi tiết đối tác:", err);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.content}>
          <h1 className={styles.title}>Đang tải thông tin đối tác...</h1>
        </div>
      </div>
    );
  }

  if (!partner) return <CustomerNotFound />;

  return (
    <PartnerForm
      key={id}
      mode="view"
      initialValues={mapPartnerToForm(partner)}
      initialContacts={extractAdditionalContacts(partner)}
    />
  );
};

export default PartnerDetail;

