import { useState } from 'react';
import api from '../../ts/api';
import { useAuth } from '../../ts/AuthContext';

import './auth.css';

export default function DevLogin() {
    const [userId, setUserId] = useState<string | ''>('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const {login} = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (userId === '') {
            setError('Please enter a user ID');
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            console.log(`Headers: ${api.defaults.headers}`)
            await api.post(
                'auth/dev', 
                { user_id: userId },
            );
            login();
            window.location.href = '/';
            // Здесь можно добавить перенаправление после успешного входа
            // Например, window.location.href = '/';
        
        } catch (err) {
            setError('Login failed. Please try again.');
            console.error('Login error:', err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className='auth-container'>
            <h3 className='txt'>Dev Login</h3>
            <form>
                <label className='txt'>UserId</label>
                <input 
                    className='input'
                    placeholder='Enter UserId'
                    type='string'
                    value={userId}
                    onChange={(e) => setUserId(e.target.value === '' ? '' : e.target.value)}
                    disabled={isLoading}
                />
                {error && <div className="error-container"><div className='error-text'>{error}</div></div>}
            </form>
            <button 
                    className='btn'
                    onClick={handleSubmit}
                    disabled={isLoading}
                >
                    {isLoading ? 'Signing in...' : 'Sign in'}
            </button>
        </div>
    );
}