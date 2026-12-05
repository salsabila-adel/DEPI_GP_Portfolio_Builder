import { Link, NavLink, useNavigate } from "react-router-dom";
import { useContext, useState } from "react";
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
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const visibleLinks = links.filter(
    ({ show }) => !show || (show === "in" ? isAuthenticated : !isAuthenticated)
  );

  function handleLogout() {
    setMenuOpen(false);
    logout();
    navigate("/");
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className={styles.navbarWrapper}>
      <div className={styles.navbar}>
        {/* Logo */}
        <Link
          to="/"
          className={styles.logo}
          aria-label="PortfolioGenie home"
          onClick={closeMenu}
        >
          <span className={styles.logoBox}>P</span>
          <span className={styles.logoText}>
            Portfolio<span className={styles.logoAccent}>Genie</span>
          </span>
        </Link>

        {/* Desktop & Tablet Navigation Links */}
        <nav className={styles.nav} aria-label="Main navigation">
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

        {/* Actions + Hamburger Button on Mobile */}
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

          <button
            type="button"
            className={styles.menuButton}
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            <i
              className={`bi ${menuOpen ? "bi-x-lg" : "bi-list"}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* Mobile Dropdown List */}
      {menuOpen && (
        <nav className={styles.mobileMenu} aria-label="Mobile navigation">
          {visibleLinks.map(({ label, to }) => (
            <NavLink
              key={to}
              to={to}
              end
              onClick={closeMenu}
              className={({ isActive }) =>
                `${styles.mobileNavLink} ${isActive ? styles.mobileActive : ""}`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}