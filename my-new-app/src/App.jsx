import { useEffect, useState } from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./Component/Navbar/navbar.jsx";
import LandingPage from "./Component/Landing_Page/landing_page.jsx";
import ProfilePage from "./Component/Profile_Page/profile_page.jsx";
import Footer from "./Component/Footer/footer.jsx";
import Terms from "./Component/Terms/terms.jsx"
import Privacy from "./Component/Privacy/privacy.jsx"
import HowItWorks from "./Component/How_It_Works/how_it_works.jsx";
import Features from "./Component/Feature/Features.jsx";
import About from "./Component/About/About.jsx";
import Contact from "./Component/Contact/Contact.jsx";
import Login from "./Component/Login/Login.jsx";
import Signup from "./Component/Signup/Signup.jsx";
import CreatePortfolio from "./Component/CreatePortfolio/CreatePortfolio.jsx";
import ProtectedRoute from "./Component/ProtectedRoute/ProtectedRoute.jsx";
import PortfolioViewPage from "./Component/PortfolioViewPage/PortfolioViewPage.jsx"; 

export default function App() {
  // الثيم محفوظ هنا (في أعلى التطبيق) عشان أي صفحة تقدر تتأثر بيه
  // "dark" هو الافتراضي، ولو المستخدم اختار light قبل كده بنرجّعه
  const [theme, setTheme] = useState(
    () => localStorage.getItem("theme") || "dark"
  );

  // كل ما الثيم يتغير: نكتبه على <html> (CSS بيقرأه) ونحفظه في المتصفح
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
        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/features" element={<Features />} />
        <Route path="/about" element={<About />} />
        <Route path="/contacts" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route
          path="/ProfilePage"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/portfolios/new"
          element={
            <ProtectedRoute>
              <CreatePortfolio />
            </ProtectedRoute>
          }
        />
        <Route path="/portfolio/:id" element={<PortfolioViewPage/>}/>
      </Routes>
      <Footer />
    </>
  );
}