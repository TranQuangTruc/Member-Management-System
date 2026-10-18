import React from "react";
import { useNavigate } from "react-router-dom";
import "./Oops.css";
import BG_404 from "../../assets/images/BG_404.png";
import logo from "../../assets/images/Logo.svg";
import illustration404 from "../../assets/images/object_404.png";
import Button from "../../components/Button/Button";

const Oops: React.FC = () => {
  const navigate = useNavigate();

  const handleGoBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  return (
    <main className="oops-page">
      <img className="oops-background" src={BG_404} alt="" aria-hidden="true" />

      <header className="oops-header">
        <img className="oops-logo" src={logo} alt="Alta Software" />
      </header>

      <section className="oops-content">
        <img
          className="oops-illustration"
          src={illustration404}
          alt="404 - Page not found"
        />

        <h1 className="oops-title">OOPS! PAGE NOT FOUND</h1>

        <p className="oops-description">
          Sorry, we couldn’t find the page you are looking for
        </p>

        <Button
          text="Go back"
          onClick={handleGoBack}
          className="oops-back-button"
          hover
        />
      </section>

      <footer className="oops-footer">
        <span>Copyright</span>
        <svg
          className="oops-copyright-icon"
          viewBox="0 0 16 16"
          fill="currentColor"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M7.33333 6H8.66667C8.84348 6 9.01305 6.07024 9.13807 6.19526C9.2631 6.32029 9.33333 6.48986 9.33333 6.66667C9.33333 6.84348 9.40357 7.01305 9.5286 7.13807C9.65362 7.26309 9.82319 7.33333 10 7.33333C10.1768 7.33333 10.3464 7.26309 10.4714 7.13807C10.5964 7.01305 10.6667 6.84348 10.6667 6.66667C10.6667 6.13623 10.456 5.62753 10.0809 5.25245C9.70581 4.87738 9.1971 4.66667 8.66667 4.66667H7.33333C6.8029 4.66667 6.29419 4.87738 5.91912 5.25245C5.54405 5.62753 5.33333 6.13623 5.33333 6.66667V9.33333C5.33333 9.86377 5.54405 10.3725 5.91912 10.7475C6.29419 11.1226 6.8029 11.3333 7.33333 11.3333H8.66667C9.1971 11.3333 9.70581 11.1226 10.0809 10.7475C10.456 10.3725 10.6667 9.86377 10.6667 9.33333C10.6667 9.15652 10.5964 8.98695 10.4714 8.86193C10.3464 8.7369 10.1768 8.66667 10 8.66667C9.82319 8.66667 9.65362 8.7369 9.5286 8.86193C9.40357 8.98695 9.33333 9.15652 9.33333 9.33333C9.33333 9.51014 9.2631 9.67971 9.13807 9.80474C9.01305 9.92976 8.84348 10 8.66667 10H7.33333C7.15652 10 6.98695 9.92976 6.86193 9.80474C6.7369 9.67971 6.66667 9.51014 6.66667 9.33333V6.66667C6.66667 6.48986 6.7369 6.32029 6.86193 6.19526C6.98695 6.07024 7.15652 6 7.33333 6V6ZM8 1.33333C6.68146 1.33333 5.39253 1.72433 4.2962 2.45687C3.19987 3.18941 2.34539 4.2306 1.8408 5.44878C1.33622 6.66695 1.2042 8.00739 1.46143 9.3006C1.71867 10.5938 2.3536 11.7817 3.28595 12.714C4.21831 13.6464 5.40619 14.2813 6.6994 14.5386C7.9926 14.7958 9.33305 14.6638 10.5512 14.1592C11.7694 13.6546 12.8106 12.8001 13.5431 11.7038C14.2757 10.6075 14.6667 9.31854 14.6667 8C14.6667 7.12452 14.4942 6.25761 14.1592 5.44878C13.8242 4.63994 13.3331 3.90501 12.714 3.28595C12.095 2.6669 11.3601 2.17583 10.5512 1.8408C9.74239 1.50577 8.87548 1.33333 8 1.33333V1.33333ZM8 13.3333C6.94517 13.3333 5.91402 13.0205 5.03696 12.4345C4.1599 11.8485 3.47631 11.0155 3.07264 10.041C2.66898 9.06644 2.56336 7.99408 2.76915 6.95952C2.97493 5.92495 3.48288 4.97464 4.22876 4.22876C4.97464 3.48288 5.92495 2.97493 6.95952 2.76915C7.99408 2.56336 9.06644 2.66898 10.041 3.07264C11.0155 3.47631 11.8485 4.1599 12.4345 5.03696C13.0205 5.91402 13.3333 6.94517 13.3333 8C13.3333 9.41449 12.7714 10.771 11.7712 11.7712C10.771 12.7714 9.41449 13.3333 8 13.3333V13.3333Z" />
        </svg>
        <span>2020 Alta Software</span>
      </footer>
    </main>
  );
};

export default Oops;