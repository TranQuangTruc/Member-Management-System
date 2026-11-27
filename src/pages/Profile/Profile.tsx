import React, { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";

import ConfirmModal from "../../components/ConfirmModal/ConfirmModal";
import ProfileForm from "../../features/ProfileForm/ProfileForm";
import { useAuth } from "../../context/AuthContext";

import type { MainContext } from "../../layouts/MainScreen/MainScreen";
import styles from "./Profile.module.css";

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { setActions } = useOutletContext<MainContext>();
  const { logout } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleCancelEdit = () => {
    setIsEditing(false);
  };

  const handleSave = () => {
    setIsEditing(false);
  };

  // HỦY ĐĂNG XUẤT
  const handleCancelLogout = () => {
    setShowLogoutConfirm(false);
  };

  // XÁC NHẬN ĐĂNG XUẤT
  const handleConfirmLogout = () => {
    setShowLogoutConfirm(false);
    logout();
    navigate("/login", { replace: true });
  };

  useEffect(() => {
    setActions(
      isEditing
        ? []
        : [
            { type: "edit", onClick: () => setIsEditing(true) },
            { type: "logout", onClick: () => setShowLogoutConfirm(true) },
          ],
    );

    return () => setActions([]);
  }, [isEditing, setActions]);

  return (
    <>
      <section className={styles["profile-content"]}>
        <ProfileForm
          isEditing={isEditing}
          onCancel={handleCancelEdit}
          onSave={handleSave}
        />
      </section>

      <ConfirmModal
        open={showLogoutConfirm}
        message="Bạn có chắc chắn muốn đăng xuất khỏi tài khoản không?"
        type="warning"
        onConfirm={handleConfirmLogout}
        onCancel={handleCancelLogout}
      />
    </>
  );
};

export default Profile;
