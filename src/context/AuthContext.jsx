import React, { createContext, useContext, useEffect, useState } from "react";
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_REACT_APP_API_BASE_URL || 'http://localhost:5000';
const userContext = createContext()
const AuthContext = ({ children }) => {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const verifyUser = async () => {
            try {
                const token = localStorage.getItem('token')
                if (token) {
                    const response = await axios.get(`${API_BASE_URL}/api/auth/verify`, {
                        headers: {
                            "Authorization": `Bearer ${token}`
                        }
                    });
                                        
                console.log(response);
                if (response.data.success) {
                    setUser(response.data.user)                   
                }
            } else {
                setUser(null);
                setLoading(false)
            }
            } catch (error) {
                console.log(error)
                if (error.response && !error.response.data.error) {
                    setUser(null)
                } 
            } finally {
                setLoading(false)
            }
        }
        verifyUser()
    }, [])
    const login = (user) => {
        setUser(user);
    };
    const logout = () => {
        setUser(null);
        localStorage.removeItem("token");
    };
 return (
    <userContext.Provider value={{user, login, logout, loading}}>
        {children}
    </userContext.Provider>
  );
};
export const useAuth = () => useContext(userContext);

export default AuthContext
