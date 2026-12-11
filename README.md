# Portfolio Genie

A React web application that helps job seekers build a professional portfolio in one place: GitHub projects, work experience, key skills, and a short bio.

> Graduation project for the **Digital Egypt Pioneers Initiative (DEPI)** – Track: **React Frontend**

🔗 **Live Demo:** <!-- TODO: add deployment link -->

---

## The Problem

Job seekers' work is usually scattered across many places (GitHub repositories, experience, skills), so employers never see the full picture in one view.

## The Solution

Portfolio Genie gives every applicant a single, organized portfolio that gathers all of their work, with a preview before publishing and a dedicated page to view and share the final result.

## Target Users

Anyone applying for a job who wants to showcase their work in a single, clean portfolio.

## Features

- **Authentication:** Sign up and log in, with protected routes for private pages
- **Portfolio creation:** Build a portfolio step by step with validated forms
- **GitHub integration:** Bring your GitHub projects into your portfolio
- **Experience and skills:** Add work experience and your strongest skills
- **Short bio:** Describe yourself briefly
- **Portfolio preview:** See how the portfolio looks before publishing
- **Portfolio view page:** A dedicated page to view the final portfolio
- **Profile page:** Manage your account and portfolio data
- **Informational pages:** Landing page, How It Works, About, Services, Contact, Privacy, and Terms
- **AI-powered auto-fill:** Upload your CV (PDF or Word) and the AI (Google GenAI) reads it and fills in your portfolio fields automatically, so you don't have to copy your information by hand

## Tech Stack

| Category | Technologies |
|---|---|
| Framework | React 19, Vite |
| Routing | React Router |
| State management | Redux Toolkit, React Redux |
| Forms and validation | React Hook Form, Zod |
| HTTP client | Axios |
| UI and styling | Bootstrap, Bootstrap Icons, Font Awesome, CSS Modules |
| Fonts | Inter, Kalam |
| Notifications | React-Toastify |
| AI | Google GenAI (`@google/genai`): extracts CV data to auto-fill the portfolio |
| Documents | pdf.js and Mammoth (read CV files), html2pdf.js (PDF export) |
| Tooling | ESLint |

## Project Structure

```
src/
├── assets/
├── Component/
│   ├── About/
│   ├── AIFilledButton/
│   ├── Contact/
│   ├── Context/
│   ├── CreatePortfolio/
│   ├── Feature/
│   ├── Footer/
│   ├── GitHubIntegration/
│   ├── How_It_Works/
│   ├── Landing_Page/
│   ├── Login/
│   ├── Navbar/
│   ├── PortfolioPreview/
│   ├── PortfolioViewPage/
│   ├── Privacy/
│   ├── Profile_Page/
│   ├── ProtectedRoute/
│   ├── Services/
│   ├── Signup/
│   └── Terms/
├── api.js
├── App.jsx
├── App.css
├── index.css
└── main.jsx
```

## Project Documentation

The repository root also contains the analysis and design documents of the project:

| Phase | Document |
|---|---|
| Phase 1 | `PortfolioGenie_Proposal.pdf` |
| Phase 1 | `PortfolioGenie_Functional_and_NonFunctional_Requirements.docx` |
| Phase 1 | `Portfolio_Survey.xlsx` |
| Design | `PortfolioGenie.html` (UI/UX design) |
| Phase 2 | `Activity Digram.drawio` |
| Phase 2 | `Class Digram.drawio` |
| Phase 2 | `PortfolioGenie_DFD.drawio` |
| Phase 2 | `PortfolioGenie_Relational_Schema.drawio` |
| Phase 2 | `PortfolioGenie_Sequence_Diagrams.drawio` |
| Phase 2 | `state diagram.drawio` |

## Getting Started

### Prerequisites

- Node.js (LTS recommended)
- npm

### Installation

```bash
git clone https://github.com/salsabila-adel/DEPI_GP_Portfolio_Builder.git
cd DEPI_GP_Portfolio_Builder/my-new-app
npm install
```

`npm install` installs every dependency listed in `package.json` (React Router, Redux Toolkit, Bootstrap, Axios, Zod, React Hook Form, html2pdf.js, pdf.js, Mammoth, and more), so no extra installs are needed.

### Environment variables

The AI auto-fill feature uses Google GenAI (Gemini) and needs an API key. Create a `.env` file inside `my-new-app/` (next to `package.json`):

```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

You can copy `.env.example` as a starting point. Get a key from [Google AI Studio](https://aistudio.google.com/apikey). Never commit your real `.env` file to GitHub.

### Run in development

```bash
npm run dev
```


## Deployment

<!-- TODO: add the hosting service name and the live link -->

## Team

| Name |
|---|
| Salsabil Adel |
| Malak Sherif |
| Mariam Wagih |
| Hager Ahmed |
| Menna Allah Abdelkader |

## Acknowledgements

Built as part of the **Digital Egypt Pioneers Initiative (DEPI)**.
