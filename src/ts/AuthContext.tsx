import { createContext, useContext, useState, useEffect } from 'react';
import api from './api';

interface Role {
    role_unique_name: string;
    role_displayed_name: string;
    role_displayed_color: string;
}

interface UserWhoResponse {
    roles: Role[];
}

interface AuthContextType {
    isAuthenticated: boolean;
    isAdmin: boolean;
    roles: Role[];
    login: () => void;
    logout: () => void;
    loading: boolean;
}

const AuthContext = createContext<AuthContextType>(null!);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);
    const [roles, setRoles] = useState<Role[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function checkAuth() {
            try {
                // Проверяем аутентификацию через API
                const response = await api.post<UserWhoResponse>('/auth/who');
                setRoles(response.data.roles);
                if (response.data.roles.some(role => role.role_unique_name === 'ceo')) {
                    setIsAdmin(true);
                }
                else {
                    setIsAdmin(false);
                }
                setIsAuthenticated(true);
            } 
            catch {
                setIsAuthenticated(false);
            } 
            finally {
                setLoading(false);
            }
        }
      
        checkAuth();
    }, []);

    const login = () => setIsAuthenticated(true);
    const logout = () => setIsAuthenticated(false);

    const value = { isAuthenticated, isAdmin, roles, login, logout, loading };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}