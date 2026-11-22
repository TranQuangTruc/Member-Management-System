import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Button from "../../components/Button/Button";
import { getLevel, updateLevel } from "../../data/levels.mock";
import {
  getMembershipLevelById,
  updateMembershipLevel,
} from "../../services/membershipLevelService";
import type { Level, LevelValues } from "../../types/typesLevel";
import LevelForm from "./LevelForm";
import styles from "./LevelForm.module.css";

const listPath = "/settings/membership-levels";

// Đọc ID từ route và dùng chung trang cho chi tiết hoặc chỉnh sửa.
const LevelPage = ({ mode }: { mode: "view" | "edit" }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [level, setLevel] = useState<Level | undefined>(getLevel(id));

  // Tải chi tiết hạng thành viên từ MSW API
  useEffect(() => {
    let active = true;
    if (id) {
      getMembershipLevelById(id)
        .then((data) => {
          if (active && data) setLevel(data);
        })
        .catch(() => {});
    }
    return () => {
      active = false;
    };
  }, [id]);

  // Chỉ điều hướng sau khi cập nhật được bản ghi đang chỉnh sửa.
  const handleSave = async (values: LevelValues) => {
    if (id) {
      try {
        await updateMembershipLevel(id, values);
      } catch {}
      updateLevel(id, values);
      navigate(`${listPath}/${id}`);
    }
  };

  if (!level) {
    return (
      <section className={`content ${styles.card}`}>
        <h1 className="h1">Không tìm thấy hạng thành viên</h1>
        <p>Hạng thành viên này không tồn tại.</p>
        <div className={styles.footer}>
          <Button
            text="Đóng"
            primary={false}
            onClick={() => navigate(listPath)}
          />
        </div>
      </section>
    );
  }

  return (
    <LevelForm
      key={`${level.id}-${mode}`}
      mode={mode}
      initialValues={level}
      onSave={handleSave}
      onClose={() =>
        navigate(mode === "edit" ? `${listPath}/${level.id}` : listPath)
      }
      onEdit={() => navigate(`${listPath}/${level.id}/edit`)}
    />
  );
};

export default LevelPage;
