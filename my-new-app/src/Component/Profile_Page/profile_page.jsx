import { useContext, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import html2pdf from "html2pdf.js";
import "bootstrap-icons/font/bootstrap-icons.css";
import {
  getProfile,
  deletePortfolio,
} from "../../api.js";
import { AuthContext } from "../Context/AuthContext";
import styles from "./profile_page.module.css";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

function PortfolioCard({ portfolio, token, onDelete, onCopyLink, onShowToast }) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const menuRef = useRef(null);

  const portfolioId = portfolio.id || portfolio._id;

  useEffect(() => {
    if (!menuOpen) return undefined;

    function handleClickOutside(event) {
      if (!menuRef.current?.contains(event.target)) setMenuOpen(false);
    }
    function handleEscape(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  function handleOpenPortfolio() {
    if (!portfolioId) return;
    navigate(`/portfolio/${portfolioId}`);
  }

  function handleDeleteClick(event) {
    event.stopPropagation();
    setMenuOpen(false);
    if (window.confirm(`Delete "${portfolio.title}"? This can't be undone.`)) {
      onDelete(portfolioId);
    }
  }

  function handleShareClick(event) {
    event.stopPropagation();
    setMenuOpen(false);
    const shareUrl = `${window.location.origin}/portfolio/${portfolioId}`;
    onCopyLink(shareUrl);
  }

  async function handleDownloadPdf(event) {
    event.stopPropagation();
    setMenuOpen(false);
    if (!portfolioId || downloadingPdf) return;

    try {
      setDownloadingPdf(true);
      onShowToast?.("Preparing PDF...");

      const authToken = token || localStorage.getItem("token");
      const res = await axios.get(`${API_BASE_URL}/api/portfolios/${portfolioId}`, {
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
      });

      const p = res?.data?.data?.portfolio || res?.data?.portfolio || portfolio;

      const container = document.createElement("div");
      container.style.padding = "24px";
      container.style.fontFamily = "Arial, sans-serif";
      container.style.color = "#1d1218";
      container.style.backgroundColor = "#ffffff";

      const skillsHtml =
        Array.isArray(p.skills) && p.skills.length
          ? `<div style="margin-top:14px;"><strong>Skills:</strong> ${p.skills.join(", ")}</div>`
          : "";

      const projectsHtml =
        Array.isArray(p.projects) && p.projects.length
          ? `<h3 style="margin-top:18px;margin-bottom:8px;">Projects</h3>${p.projects
              .map(
                (proj) =>
                  `<div style="margin-bottom:10px;">
                    <strong>${proj.title || ""}</strong>
                    <p style="margin:3px 0;color:#444;">${proj.description || ""}</p>
                    ${
                      Array.isArray(proj.technologies) && proj.technologies.length
                        ? `<small style="color:#6d5a63;">Tech: ${proj.technologies.join(", ")}</small>`
                        : ""
                    }
                  </div>`
              )
              .join("")}`
          : "";

      const experienceHtml =
        Array.isArray(p.experience) && p.experience.length
          ? `<h3 style="margin-top:18px;margin-bottom:8px;">Experience</h3>${p.experience
              .map(
                (exp) =>
                  `<div style="margin-bottom:10px;">
                    <strong>${exp.position || ""}${exp.position && exp.company ? " — " : ""}${exp.company || ""}</strong>
                    ${exp.description ? `<p style="margin:3px 0;color:#444;">${exp.description}</p>` : ""}
                  </div>`
              )
              .join("")}`
          : "";

      const eduList = Array.isArray(p.education)
        ? p.education
        : p.education
        ? [p.education]
        : [];
      const validEdu = eduList.filter((ed) => ed?.institution || ed?.degree);
      const educationHtml = validEdu.length
        ? `<h3 style="margin-top:18px;margin-bottom:8px;">Education</h3>${validEdu
            .map(
              (ed) =>
                `<div style="margin-bottom:8px;">
                  <strong>${ed.degree || ""}${ed.degree && ed.field ? " in " : ""}${ed.field || ""}</strong>
                  ${ed.institution ? `<div style="color:#444;">${ed.institution}</div>` : ""}
                </div>`
            )
            .join("")}`
        : "";

      container.innerHTML = `
        <h1 style="margin-bottom:4px;">${p.fullName || p.title || "Portfolio"}</h1>
        ${p.title ? `<h3 style="margin-top:0;color:#6d5a63;font-weight:400;">${p.title}</h3>` : ""}
        ${p.about ? `<p style="line-height:1.5;">${p.about}</p>` : ""}
        ${skillsHtml}
        ${projectsHtml}
        ${experienceHtml}
        ${educationHtml}
      `;

      const fileName = `${(p.title || p.fullName || "Portfolio")
        .trim()
        .replace(/\s+/g, "_")}.pdf`;

      await html2pdf()
        .set({
          margin: 10,
          filename: fileName,
          image: { type: "jpeg", quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff" },
          jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        })
        .from(container)
        .save();

      onShowToast?.("PDF downloaded!");
    } catch (err) {
      console.error("PDF download error:", err);
      alert("Could not generate PDF. Please try again.");
    } finally {
      setDownloadingPdf(false);
    }
  }

  const projectsCount = Array.isArray(portfolio.projects)
    ? portfolio.projects.length
    : portfolio.projects ?? 0;

  const updatedLabel = portfolio.updatedAt
    ? new Date(portfolio.updatedAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
    : portfolio.updated || "Live";

  const meta = `${portfolio.title || "Portfolio"} · ${
    portfolio.status === "draft" ? "Draft" : `Updated ${updatedLabel}`
  }`;

  return (
    <article
      className={styles.card}
      onClick={handleOpenPortfolio}
      style={{ cursor: "pointer" }}
    >
      <div className={styles.thumb}>
        <div
          className={styles.menuWrap}
          ref={menuRef}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className={styles.dots}
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={`Options for ${portfolio.title}`}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
          >
            <i className="bi bi-three-dots" aria-hidden="true" />
          </button>

          {menuOpen && (
            <div className={styles.menu} role="menu">
              <button
                type="button"
                className={styles.menuItem}
                role="menuitem"
                onClick={handleShareClick}
              >
                <i className="bi bi-share" aria-hidden="true" /> Share link
              </button>
              <button
                type="button"
                className={styles.menuItem}
                role="menuitem"
                onClick={handleDownloadPdf}
                disabled={downloadingPdf}
              >
                <i className="bi bi-download" aria-hidden="true" />{" "}
                {downloadingPdf ? "Downloading..." : "Download as PDF"}
              </button>
              <button
                type="button"
                className={`${styles.menuItem} ${styles.danger}`}
                role="menuitem"
                onClick={handleDeleteClick}
              >
                <i className="bi bi-trash" aria-hidden="true" /> Delete
              </button>
            </div>
          )}
        </div>
      </div>

      <h3>{portfolio.title}</h3>
      <p className={styles.meta}>{meta}</p>
      <ul className={styles.tags}>
        <li>{portfolio.status === "draft" ? "Draft" : "Live"}</li>
        <li>{projectsCount} projects</li>
      </ul>
    </article>
  );
}

export default function ProfilePage() {
  const { user, setUser, token } = useContext(AuthContext);

  const [profile, setProfile] = useState(null);
  const [portfolios, setPortfolios] = useState([]);
  const [photoPreview, setPhotoPreview] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [error, setError] = useState("");

  function showToast(msg) {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg("");
    }, 2500);
  }

  useEffect(() => {
    let ignore = false;

    async function loadData() {
      const authToken = token || localStorage.getItem("token");
      const headers = authToken
        ? { Authorization: `Bearer ${authToken}` }
        : {};

      try {
        const [profileRes, portfoliosRes, meRes] = await Promise.allSettled([
          getProfile(),
          axios.get(`${API_BASE_URL}/api/portfolios/my`, { headers }),
          authToken
            ? axios.get(`${API_BASE_URL}/api/auth/me`, { headers })
            : Promise.resolve(null),
        ]);

        if (ignore) return;

        if (profileRes.status === "fulfilled") {
          setProfile(profileRes.value);
        }

        if (meRes.status === "fulfilled" && meRes.value?.data?.data?.user) {
          setUser(meRes.value.data.data.user);
        }

        if (portfoliosRes.status === "fulfilled") {
          const backendPortfolios =
            portfoliosRes.value?.data?.data?.portfolios ||
            portfoliosRes.value?.data?.portfolios ||
            [];
          setPortfolios(backendPortfolios);
        } else {
          setError("Can't Load Portfolios Now, Check Your Server");
        }
      } catch (err) {
        if (!ignore) setError(err.message || "Something went wrong.");
      }
    }

    loadData();
    return () => {
      ignore = true;
    };
  }, [token, setUser]);

  useEffect(() => {
    if (!photoPreview) return undefined;
    return () => URL.revokeObjectURL(photoPreview);
  }, [photoPreview]);

  async function handlePhotoChange(event) {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;

    const previewUrl = URL.createObjectURL(file);
    setPhotoPreview(previewUrl);
    setUploadingPhoto(true);

    try {
      const authToken = token || localStorage.getItem("token");
      const formData = new FormData();
      formData.append("image", file);

      const res = await axios.post(`${API_BASE_URL}/api/uploads/image`, formData, {
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
      });

      const uploadedUrl = res?.data?.data?.url || res?.data?.url;

      if (uploadedUrl) {
        setUser((prev) =>
          prev ? { ...prev, profileImage: uploadedUrl } : { profileImage: uploadedUrl }
        );
        setPhotoPreview("");
        showToast("Profile photo updated!");
      }
    } catch (err) {
      setPhotoPreview("");
      alert(
        err?.response?.data?.message ||
          "Could not upload profile photo. Please try again."
      );
    } finally {
      setUploadingPhoto(false);
      event.target.value = "";
    }
  }

  async function handleCopyLink(url) {
    try {
      await navigator.clipboard.writeText(url);
      showToast("Portfolio link copied!");
    } catch {
      alert("Could not copy link.");
    }
  }

  async function handleDelete(id) {
    try {
      const authToken = token || localStorage.getItem("token");
      await axios.delete(`${API_BASE_URL}/api/portfolios/${id}`, {
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
      });
      setPortfolios((current) =>
        current.filter((item) => (item.id || item._id) !== id)
      );
      showToast("Portfolio deleted.");
    } catch {
      try {
        await deletePortfolio(id);
        setPortfolios((current) =>
          current.filter((item) => (item.id || item._id) !== id)
        );
        showToast("Portfolio deleted.");
      } catch {
        alert("Could not delete the portfolio. Please try again.");
      }
    }
  }

  if (error) {
    return (
      <main className={styles.page}>
        <p className={styles.error} role="alert">
          {error}
        </p>
      </main>
    );
  }

  if (!profile && !user) {
    return (
      <main className={styles.page}>
        <p className={styles.loading} role="status">
          Loading your profile...
        </p>
      </main>
    );
  }

  const displayName = user?.fullName || profile?.name || "User";
  const photo =
    photoPreview || user?.profileImage || profile?.photoUrl || "";
  const subtitle = [profile?.jobTitle, profile?.location]
    .filter(Boolean)
    .join(" · ");
  const githubText = profile?.githubUrl?.replace(/^https?:\/\//, "");

  return (
    <main className={styles.page}>
      {toastMsg && (
        <div
          role="status"
          style={{
            position: "fixed",
            bottom: "20px",
            right: "20px",
            zIndex: 1050,
            padding: "10px 16px",
            borderRadius: "10px",
            backgroundColor: "var(--primary, #A3124A)",
            color: "#FFFFFF",
            fontWeight: 500,
          }}
        >
          {toastMsg}
        </div>
      )}

      <section className={styles.profileHeader}>
        <label className={styles.avatar} title="Change photo">
          {photo ? (
            <img src={photo} alt={`${displayName}'s profile photo`} />
          ) : (
            <span className={styles.avatarFallback} />
          )}
          <span className={styles.avatarOverlay} aria-hidden="true">
            <i
              className={
                uploadingPhoto
                  ? "bi bi-arrow-repeat"
                  : "bi bi-camera-fill"
              }
            />
          </span>
          <span className={styles.visuallyHidden}>Change profile photo</span>
          <input
            type="file"
            accept="image/*"
            disabled={uploadingPhoto}
            onChange={handlePhotoChange}
            className={styles.visuallyHidden}
          />
        </label>

        <div className={styles.about}>
          <h1>{displayName}</h1>
          {subtitle && <p>{subtitle}</p>}
          {profile?.bio && <p>{profile.bio}</p>}
          {profile?.githubUrl && (
            <a href={profile.githubUrl} target="_blank" rel="noreferrer">
              {githubText}
            </a>
          )}
        </div>

        {/* <div className={styles.editPart}>
          <Link
            to="/companies"
            className={`${styles.btn} ${styles.btnPrimary}`}
          >
            Reach companies
          </Link>
        </div> */}

        <div >
          <div className={styles.statistics}>
            <span className={styles.statValue}>{portfolios.length}</span>
            <span className={styles.statLabel}>portfolios</span>
          </div>
        </div>
      </section>

      <hr />

      <section className={styles.myPortfolios}>
        <div className={styles.titleOfPortfolios}>
          <h2>My portfolios</h2>
          <Link
            to="/portfolios/new"
            className={`${styles.btn} ${styles.btnPrimary}`}
          >
            + New portfolio
          </Link>
        </div>

        {portfolios.length === 0 ? (
          <div className={styles.empty}>
            <p>No portfolios yet.</p>
            <p>
              Connect GitHub or add a new portfolio and it will show up here.
            </p>
          </div>
        ) : (
          <div className={styles.portfolioList}>
            {portfolios.map((portfolio) => (
              <PortfolioCard
                key={portfolio.id || portfolio._id}
                portfolio={portfolio}
                token={token}
                onDelete={handleDelete}
                onCopyLink={handleCopyLink}
                onShowToast={showToast}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}