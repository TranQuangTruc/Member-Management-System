import React from "react";
import "./LoginScreen.css";
import { useNavigate } from "react-router-dom";

const LoginScreen = () => {
  const navigate = useNavigate();
  navigate("/", { replace: true });
  return <div>LoginScreen</div>;
};

export default LoginScreen;
