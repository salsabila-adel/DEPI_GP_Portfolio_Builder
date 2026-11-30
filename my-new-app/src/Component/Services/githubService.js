
const baseUrl = "https://api.github.com";

const errorMessages = {
    401: "Unauthorized request",
    403: "GitHub API rate limit exceeded or access forbidden",
    404: "GitHub user or repository not found",
};

// Reusable function for GitHub API requests
const githubRequest = async (endpoint) => {
    const response = await fetch(`${baseUrl}${endpoint}`);

    if (!response.ok) {
        throw new Error(
            errorMessages[response.status] || "GitHub request failed"
        );
    }

    return response.json();
};

// Get user's public repositories
export const getRepositories = async (username) => {
    return githubRequest(
        `/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=30`
    );
};

// Get all programming languages used in a repository
export const getRepositoryLanguages = async (owner, repo) => {
    return githubRequest(
        `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/languages`
    );
};