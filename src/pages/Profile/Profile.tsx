import React, { useState } from "react";

import Breadcrumb from "../../components/Breadcrumb/Breadcrumb";
import UserProfile from "../../components/UserProfile/UserProfile";
import ActionButton from "../../components/ActionButton/ActionButton";
import ProfileForm from "../../features/ProfileForm/ProfileForm";

import BG from "../../assets/icons/BG.svg";
import avatar from "../../assets/images/avatar.png";

import "./Profile.css";

const Profile: React.FC = () => {
  const [isEditing, setIsEditing] = useState(false);

  const user = {
    name: "Cát Tường",
    role: "Admin",
    avatar,
  };

  return (
    <main className="profile-page">
      {/* NỀN CAM CỦA MAIN SCREEN */}
      <img src={BG} alt="" className="profile-page__background" />

      {/* BREADCRUMB VÀ USERPROFILE */}
      <div className="profile-page__header">
        <Breadcrumb className="profile-page__breadcrumb" />
        <UserProfile user={user} />
      </div>

      {/* KHUNG TRẮNG VÀ ACTIONBUTTON */}
      <div className="profile-layout">
        <section className="profile-content">
          <ProfileForm
            isEditing={isEditing}
            onCancel={() => setIsEditing(false)}
            onSave={() => setIsEditing(false)}
          />
        </section>

        {!isEditing && (
          <div className="profile-action">
            <ActionButton type="edit" onClick={() => setIsEditing(true)} />

            <ActionButton
              type="logout"
              onClick={() => {
                // TODO: Gọi ConfirmModal khi kết nối đăng xuất
                console.log("Đăng xuất");
              }}
            />
          </div>
        )}
      </div>
    </main>
  );
};

export default Profile;
