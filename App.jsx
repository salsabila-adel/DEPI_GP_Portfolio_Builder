import { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./Component/Navbar/navbar.jsx";
import LandingPage from "./Component/Landing_Page/landing_page.jsx";
import ProfilePage from "./Component/Profile_Page/profile_page.jsx";
import Footer from "./Component/Footer/footer.jsx";
import Terms from "./Component/Terms/terms.jsx"
import Privacy from "./Component/Privacy/privacy.jsx"
import HowItWorks from "./Component/How_It_Works/how_it_works.jsx";

export default function App() {
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "dark"
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  }

  return (
    <>
      <Navbar theme={theme} onToggleTheme={toggleTheme} />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/ProfilePage" element={<ProfilePage />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
      </Routes>
      <Footer />
    </>
  );
}