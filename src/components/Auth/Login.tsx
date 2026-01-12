import { useState } from 'react';
import styled from 'styled-components';
import { ThemeSwitcher } from '../ThemeSwitcher/ThemeSwitcher';
import api from '../../ts/api';
import { fadeIn, PageContainer } from '../../helpers/styles/base';
import { useAuth } from '../../ts/AuthContext';

// Стилизованные компоненты
const Card = styled.div`
  display: flex;
  flex-direction: column;
  margin: 15px;
  background: ${props => props.theme.colors.card};
  backdrop-filter: blur(15px);
  border-radius: 16px;
  border: 1px solid ${props => props.theme.colors.primary}30;
  width: 95%;
  min-width: 375px;
  animation: ${fadeIn} 0.6s ease-out;
  position: relative;
  overflow: hidden;
  z-index: 1;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 3px;
    background: linear-gradient(90deg, 
      ${props => props.theme.colors.gradient[0]},
      ${props => props.theme.colors.gradient[1]},
      ${props => props.theme.colors.gradient[2]}
    );
  }

  @media (min-width: 600px) {
    width: 80%;
    max-width: 500px;
  }
`;

const AuthCard = styled(Card)`
  padding: 30px;
  gap: 20px;
`;

const Title = styled.h1`
  color: ${props => props.theme.colors.primary};
  font-size: 2rem;
  font-weight: bold;
  text-align: center;
  margin-bottom: 10px;
  text-shadow: 0 0 15px ${props => props.theme.colors.primary}50;
`;

const Subtitle = styled.p`
  color: ${props => props.theme.colors.text}90;
  text-align: center;
  margin-bottom: 30px;
  font-size: 1rem;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const InputGroup = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
`;

const Label = styled.label`
  color: ${props => props.theme.colors.text};
  font-weight: 500;
  font-weight: 800;
  padding-left: 40px;
  align-self: flex-start;
  font-size: 0.9rem;
`;

const Input = styled.input`
  padding: 15px;
  width: 80%;
  border: 1px solid ${props => props.theme.colors.primary}30;
  border-radius: 10px;
  background: rgba(0, 0, 0, 0.3);
  color: ${props => props.theme.colors.text};
  font-size: 1rem;
  transition: all 0.3s ease;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
    box-shadow: 0 0 10px ${props => props.theme.colors.primary}30;
  }

  &::placeholder {
    color: ${props => props.theme.colors.text}60;
  }
`;

const AuthButton = styled.button<{ $variant: 'primary' | 'secondary' }>`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 16px;
  border: none;
  border-radius: 10px;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
  background: linear-gradient(135deg, 
    ${props => props.$variant === 'primary' 
      ? `${props.theme.colors.primary}, ${props.theme.colors.secondary}`
      : `${props.theme.colors.accent}, ${props.theme.colors.primary}`
    }
  );
  color: #000;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent);
    transition: left 0.5s;
  }

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.6);
    &::before {
      left: 100%;
    }
  }

  &:active {
    transform: translateY(-1px);
  }

  &:disabled {
    background: #333;
    color: #666;
    transform: none;
    box-shadow: none;
    cursor: not-allowed;
  }
`;

const ToggleText = styled.p`
  text-align: center;
  color: ${props => props.theme.colors.text}80;
  margin-top: 20px;
`;

const ToggleButton = styled.button`
  background: none;
  border: none;
  color: ${props => props.theme.colors.primary};
  cursor: pointer;
  font-weight: 600;
  text-decoration: underline;
  margin-left: 5px;

  &:hover {
    color: ${props => props.theme.colors.secondary};
  }
`;

const ErrorMessage = styled.div`
  background: rgba(255, 0, 0, 0.1);
  border: 1px solid rgba(255, 0, 0, 0.3);
  color: #ff6b6b;
  padding: 12px;
  border-radius: 8px;
  text-align: center;
  font-size: 0.9rem;
`;

const SuccessMessage = styled.div`
  background: rgba(0, 255, 0, 0.1);
  border: 1px solid rgba(0, 255, 0, 0.3);
  color: #51cf66;
  padding: 12px;
  border-radius: 8px;
  text-align: center;
  font-size: 0.9rem;
`;

interface LoginData {
  username: string;
  password: string;
}

interface RegisterData {
  tg_id: number;
  username?: string;
  password: string;
  first_name?: string;
  last_name?: string;
}

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');

    const {login} = useAuth();

    // Форма логина
    const [loginData, setLoginData] = useState<LoginData>({
        username: '',
        password: ''
    });

    // Форма регистрации
    const [registerData, setRegisterData] = useState<RegisterData>({
        tg_id: 0,
        username: '',
        password: '',
        first_name: '',
        last_name: ''
    });

  const handleLoginChange = (field: keyof LoginData, value: string) => {
    setLoginData(prev => ({ ...prev, [field]: value }));
    setError('');
  };

  const handleRegisterChange = (field: keyof RegisterData, value: string | number) => {
    setRegisterData(prev => ({ ...prev, [field]: value }));
    setError('');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/login', {
        username: loginData.username,
        password: loginData.password
      });
      login();
      window.location.href = '/';
      // Здесь можно сохранить токен и перенаправить пользователя
      setSuccess('Login successful!');
      console.log('Login response:', response.data);
      
      // Пример: сохранение токена и редирект
      // localStorage.setItem('token', response.data.access_token);
      // window.location.href = '/me';

    } catch (err: any) {
      setError(err.response?.data?.detail || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await api.post('/auth/register', registerData);
      
      setSuccess('Registration successful! You can now login.');
      setIsLogin(true); // Переключаем на логин после успешной регистрации
      console.log('Register response:', response.data);

    } catch (err: any) {
      setError(err.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const resetForms = () => {
    setLoginData({ username: '', password: '' });
    setRegisterData({ 
      tg_id: 0, 
      username: '', 
      password: '', 
      first_name: '', 
      last_name: '' 
    });
    setError('');
    setSuccess('');
  };

  return (
    <>
      <PageContainer>
        <AuthCard>
          <Title>{isLogin ? 'С возвращением' : 'Создать аккаунт'}</Title>
          <Subtitle>
            {isLogin 
              ? 'Войдите в аккаунт, чтобы продолжить' 
              : 'Присоединитесь к нам, чтобы начать работу'
            }
          </Subtitle>

          {error && <ErrorMessage>{error}</ErrorMessage>}
          {success && <SuccessMessage>{success}</SuccessMessage>}

          {isLogin ? (
            <Form onSubmit={handleLogin}>
              <InputGroup>
                <Label htmlFor="username">Логин</Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="Введите логин"
                  value={loginData.username}
                  onChange={(e) => handleLoginChange('username', e.target.value)}
                  required
                />
              </InputGroup>

              <InputGroup>
                <Label htmlFor="password">Пароль</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Введите пароль"
                  value={loginData.password}
                  onChange={(e) => handleLoginChange('password', e.target.value)}
                  required
                />
              </InputGroup>

              <AuthButton 
                type="submit" 
                $variant="primary"
                disabled={loading}
              >
                {loading ? 'Вход...' : 'Войти'}
              </AuthButton>
            </Form>
          ) : (
            <Form onSubmit={handleRegister}>
              <InputGroup>
                <Label htmlFor="tg_id">Telegram ID</Label>
                <Input
                  id="tg_id"
                  type="number"
                  placeholder="Enter your Telegram ID"
                  value={registerData.tg_id || ''}
                  onChange={(e) => handleRegisterChange('tg_id', parseInt(e.target.value) || 0)}
                  required
                />
              </InputGroup>

              <InputGroup>
                <Label htmlFor="reg_username">Username (optional)</Label>
                <Input
                  id="reg_username"
                  type="text"
                  placeholder="Choose a username"
                  value={registerData.username}
                  onChange={(e) => handleRegisterChange('username', e.target.value)}
                />
              </InputGroup>

              <InputGroup>
                <Label htmlFor="reg_password">Password</Label>
                <Input
                  id="reg_password"
                  type="password"
                  placeholder="Create a password"
                  value={registerData.password}
                  onChange={(e) => handleRegisterChange('password', e.target.value)}
                  required
                />
              </InputGroup>

              <InputGroup>
                <Label htmlFor="first_name">First Name (optional)</Label>
                <Input
                  id="first_name"
                  type="text"
                  placeholder="Enter your first name"
                  value={registerData.first_name}
                  onChange={(e) => handleRegisterChange('first_name', e.target.value)}
                />
              </InputGroup>

              <InputGroup>
                <Label htmlFor="last_name">Last Name (optional)</Label>
                <Input
                  id="last_name"
                  type="text"
                  placeholder="Enter your last name"
                  value={registerData.last_name}
                  onChange={(e) => handleRegisterChange('last_name', e.target.value)}
                />
              </InputGroup>

              <AuthButton 
                type="submit" 
                $variant="secondary"
                disabled={loading}
              >
                {loading ? 'Создание аккаунта...' : 'Зарегистрироваться'}
              </AuthButton>
            </Form>
          )}

          <ToggleText>
            {isLogin ? "Нет аккаунта?" : "Уже есть аккаунт?"}
            <ToggleButton 
              type="button"
              onClick={() => {
                setIsLogin(!isLogin);
                resetForms();
              }}
            >
              {isLogin ? 'Зарегистрироваться' : 'Войти'}
            </ToggleButton>
          </ToggleText>
        </AuthCard>
      </PageContainer>
      
      <ThemeSwitcher />
    </>
  );
}