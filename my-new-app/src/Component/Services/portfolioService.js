
const API_URL = "http://localhost:5000/api";

export const createPortfolio = async (portfolioData, token) => {
  const response = await fetch(`${API_URL}/portfolios`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(portfolioData),
  });

  const result = await response.json();
  console.log("Validation errors:", result.errors);

  console.log("Backend response:", result);


  if (!response.ok) {
    throw new Error(result.message || "Failed to save portfolio");
  }

  return result.data.portfolio;
};