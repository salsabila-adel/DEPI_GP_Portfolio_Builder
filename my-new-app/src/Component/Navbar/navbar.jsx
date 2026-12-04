import { Link, NavLink, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../Context/AuthContext";
import "bootstrap-icons/font/bootstrap-icons.css";
import styles from "./navbar.module.css";

const links = [
  { label: "Home", to: "/", show: "out" },
  { label: "Features", to: "/features" },
  { label: "How it works", to: "/how-it-works" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contacts" },
  { label: "Create Portfolio", to: "/portfolios/new", show: "in" },
  { label: "ProfilePage", to: "/ProfilePage", show: "in" },
];

export default function Navbar({ theme, onToggleTheme }) {
  const isDark = theme === "dark";
  const { isAuthenticated, logout } = useContext(AuthContext);
  const visibleLinks = links.filter(
  ({ show }) => !show || (show === "in" ? isAuthenticated : !isAuthenticated)
);
const navigate = useNavigate();

function handleLogout() {
  logout();
  navigate("/");
}

  return (
    <header className={styles.navbar}>
      <Link to="/" className={styles.logo} aria-label="PortfolioGenie home">
        <span className={styles.logoBox}>P</span>
        <span className={styles.logoText}>
          Portfolio<span className={styles.logoAccent}>Genie</span>
        </span>
      </Link>

      <nav className={styles.nav}>
        {visibleLinks.map(({ label, to }) => (
          <NavLink
            key={to}
            to={to}
            end
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.active : ""}`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>

      <div className={styles.actions}>
        {isAuthenticated ? (
  <button
    type="button"
    className={styles.loginButton}
    onClick={handleLogout}
  >
    Log out
  </button>
) : (
  <>
    <Link to="/login" className={styles.loginButton}>
      Log in
    </Link>

    <Link to="/signup" className={styles.signupButton}>
      Sign up
    </Link>
  </>
)}

        
        <button
          type="button"
          className={styles.themeButton}
          onClick={onToggleTheme}
          aria-label={isDark ? "Change to light mode" : "Change to dark mode"}
        >
          <i
            className={`bi ${isDark ? "bi-moon-fill" : "bi-sun-fill"}`}
            aria-hidden="true"
          />
        </button>
      </div>
    </header>
  );
}