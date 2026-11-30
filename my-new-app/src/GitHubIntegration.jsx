import { useState } from "react";
import { getRepositories, getRepositoryLanguages } from "../../services/githubService";


function GitHubIntegration({username,onAddProjects }) {
    const [repositories , setrepositories] = useState([]);
    const [error, setError] = useState("");
    const [selectedRepos, setSelectedRepos] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [repositoryLanguages, setRepositoryLanguages] = useState({});

    const connection = async () =>{
        if(!username.trim()){
            setError("Please enter your GitHub username");
            return;
        }

        try{

            const data = await getRepositories(username);

            const topFiveRepositories = [...data]
            .sort((a, b) => b.stargazers_count - a.stargazers_count)
            .slice(0, 5);

            setrepositories(topFiveRepositories);

            const languagesData = await Promise.all(
                topFiveRepositories.map(async (repo) => {
                    const languages = await getRepositoryLanguages(
                        username,
                        repo.name
                    );
            
                    return {
                        id: repo.id,
                        languages: Object.keys(languages),
                    };
                })
            );
            
            const languagesMap = {};
            
            languagesData.forEach((item) => {
                languagesMap[item.id] = item.languages;
            });
            
            setRepositoryLanguages(languagesMap);

            setSelectedRepos([]);
            setShowModal(true);

        }catch(error){
            setError(error.message);
        }

    };

    const handleAddSelected = () => {
        const selectedProjects = repositories
            .filter((repo) => selectedRepos.includes(repo.id))
            .map((repo) => ({
                title: repo.name,
                description: repo.description || "No description",
                technologies: repositoryLanguages[repo.id] || [],
                githubUrl: repo.html_url,
                liveUrl: "",
            }));
    
        if (selectedProjects.length === 0) {
            setError("Please select at least one repository");
            return;
        }
    
        onAddProjects(selectedProjects);
        setError("");
        setShowModal(false);
    };

    return(

        <div>
            <button
                type="button"
                className="btn section-btn"
                onClick={connection}
            >
                Import from GitHub
            </button>

            {/* like Is error is true?  */}
            {error && <p>{error}</p>} 


            <div>
            {showModal && (
    <div className="modal d-block" tabIndex="-1"  style={{ backgroundColor: "rgba(0,0,0,0.75)"}}>
        <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content  text-white border-secondary rounded-4 p-3"
             style={{ backgroundColor: "#160d14", border: "1px solid #422235" }}>

                <div className="modal-header border-secondary">
                    <h5 className="modal-title fw-bold">
                        Import from GitHub
                    </h5>
                    <button
                        type="button"
                        className="btn-close btn-close-white"
                        onClick={() => setShowModal(false)}
                    />
                </div>

                <div className="modal-body">
                    <p className="text-secondary">
                        Select the repositories you want to add.
                    </p>

                    {repositories.map((repo) => (
                        <div
                            key={repo.id}
                            className="d-flex align-items-start gap-3 border border-secondary rounded-3 p-3 mb-2"
                            style={{ backgroundColor: "#1b1019", borderColor: "#422235" }}
                        >
                            <input
                                className="form-check-input mt-1"
                                type="checkbox"
                                checked={selectedRepos.includes(repo.id)}
                                onChange={(e) => {
                                    if (e.target.checked) {
                                        setSelectedRepos((prev) => [...prev, repo.id]);
                                    } else {
                                        setSelectedRepos((prev) =>
                                            prev.filter((id) => id !== repo.id)
                                        );
                                    }
                                }}
                            />

                            <div>
                                <h6 className="fw-semibold mb-1">
                                    {repo.name}
                                </h6>
                                <p className="text-secondary small mb-1">
                                    {repo.description || "No description"}
                                </p>
                                <div className="d-flex flex-wrap gap-2 mt-2">
                               
                                    {(repositoryLanguages[repo.id] || []).map((language) => (
                                        <span
                                            key={language}
                                            className="badge rounded-pill "
                                            style={{ backgroundColor: "#9D174D" }}
                                        >
                                            {language}
                                        </span>
                                    ))}
                                </div>
                                <small className="text-secondary">
                                     ⭐ {repo.stargazers_count}
                                </small>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="modal-footer border-secondary">
                    <button
                        className="btn btn-outline-secondary rounded-pill"
                        onClick={() => setShowModal(false)}
                        
                    >
                        Cancel
                    </button>

                    <button className="btn btn-primary rounded-pill"
                    onClick={handleAddSelected}>
                        
                        Add selected
                    </button>
                </div>

            </div>
        </div>
    </div>
)}
            </div>
            



        </div>



    )

       
    


}
export default GitHubIntegration;