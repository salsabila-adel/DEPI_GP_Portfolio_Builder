import { createContext,useState } from "react";
export const AuthContext = createContext(null);
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(() => localStorage.getItem('token'));
    const isAuthenticated = !!token;
     const logout =()=>{
        localStorage.removeItem('token');
        setUser(null);
        setToken(null);
     }
    return (
        <AuthContext.Provider value={{ user,setUser,token,setToken, isAuthenticated,logout }}>
            {children}
        </AuthContext.Provider>
    );
}