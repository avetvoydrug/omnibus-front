import './App.css'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import { ThemeProviderWrapper } from './components/contexts/ThemeContext';
import { NotificationProvider } from './components/contexts/Notifications';
import Me from './pages/Me';
import Auth from './pages/Auth';
import Stats from './pages/Stats';
import NotFound from './pages/NotFound';


import { AuthProvider, useAuth } from './ts/AuthContext';
import AdminPage from './components/admin/Admin';

function AppRoutes() {
    const { isAuthenticated, isAdmin, loading} = useAuth();
    if (loading) {
      return <div>Loading...</div>;
    }

    return (
      <ThemeProviderWrapper>
        <NotificationProvider>
        <Routes>
          {/* Роуты для авторизованных пользователей */}
          {isAuthenticated ? (
            <>
                <Route path="/" element={<Me />} />
                <Route path="/stats" element={<Stats />} />
                <Route path="/login" element={<Navigate to="/" replace/>} />
                {isAdmin ? 
                      (
                          <Route path='/admin' element={<AdminPage/>} />
                      )
                      :
                      (
                          null
                      )
                }
            </>
          ) : (
            // Роуты для гостей
            <>
              <Route path="/" element={<Navigate to="/login" replace />} />
              <Route path="/login" element={<Auth />} />
            </>
          )}

          {/* 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        </NotificationProvider>
      </ThemeProviderWrapper>
    );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}