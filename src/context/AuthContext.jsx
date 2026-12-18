import React, { createContext, useContext, useEffect, useState } from "react";
import axios from 'axios';
import { API_BASE_URL, getToken, setToken, clearToken, installAuthInterceptor } from '../utils/api';

installAuthInterceptor();

const userContext = createContext()
const AuthContext = ({ children }) => {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const verifyUser = async () => {
            const token = getToken()
            if (!token) {
                setUser(null);
                setLoading(false)
                return
            }
            try {
                const response = await axios.get(`${API_BASE_URL}/api/auth/verify`, {
                    headers: { "Authorization": `Bearer ${token}` }
                });
                if (response.data.success) {
                    setUser(response.data.user)
                } else {
                    // Token rejected by the server: drop it so we don't retry forever.
                    clearToken()
                    setUser(null)
                }
            } catch (error) {
                // 401/403 = expired or invalid token -> clear it and go to login.
                // Network/server errors keep the token so a refresh can recover.
                if (error.response && [401, 403].includes(error.response.status)) {
                    clearToken()
                }
                setUser(null)
            } finally {
                setLoading(false)
            }
        }
        verifyUser()
    }, [])

    const login = (user, token, remember = true) => {
        if (token) setToken(token, remember);
        setUser(user);
    };
    const logout = () => {
        setUser(null);
        clearToken();
    };
    return (
        <userContext.Provider value={{ user, login, logout, loading }}>
            {children}
        </userContext.Provider>
    );
};
export const useAuth = () => useContext(userContext);
export default AuthContext
