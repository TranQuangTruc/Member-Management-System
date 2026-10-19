import React from "react";
import FileArchive from "../../features/FileArchive/FileArchive";
import UserProfile from "../../components/UserProfile/UserProfile";
import avatar from "../../assets/images/avatar.png";
import { useNavigate } from "react-router-dom";
import "../../styles/common.css";
import "./Home.css";

const Home: React.FC = () => {
  const navigate = useNavigate();
  const user = {
    name: "Cát Tường",
    role: "Admin",
    avatar: avatar,
  };
  return (
    <main className="home-page">
      <div
        className="home-profile"
        role="link"
        tabIndex={0}
        onClick={() => navigate("/profile")}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            navigate("/profile");
          }
        }}
      >
        <UserProfile user={user} />
      </div>
      <div className="home-layout">
        <div className="common-content home-content">
          <h1 className="common-h1">Tài liệu lưu trữ</h1>
          <FileArchive />
        </div>
      </div>
    </main>
  );
};

export default Home;
