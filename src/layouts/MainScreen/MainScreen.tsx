import React from "react";
import "./MainScreen.css";
import { Outlet } from "react-router-dom";
import Sidebar from "../../components/Sidebar/Sidebar";
// import Header from "../../components/Header/Header";
import BG from "../../assets/icons/BG.svg";

const MainScreen = () => {
  return (
    <div className="main-screen">
      <img src={BG} alt="b-r" className="background-shape" />
      <Sidebar />
      <div className="main-right">
        <header className="header"></header>
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainScreen;
