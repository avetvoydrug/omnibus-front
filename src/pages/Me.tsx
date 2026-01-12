// pages/Me.tsx
import { useState, useEffect } from 'react';
import styled, { keyframes } from 'styled-components';
import Navigation from '../components/Navigation/Navi';
import { ThemeSwitcher } from '../components/ThemeSwitcher/ThemeSwitcher';
import api from '../ts/api';
import AvatarUpdateDialog from '../components/Dialogs/AvatarUpdateDialog';
import EditFieldDialog from '../components/Dialogs/EditFieldDialog';
import EditableText from '../components/Dialogs/EditableText';
import ChangePasswordDialog from '../components/Dialogs/ChangePasswordDialog';
import { Edit, Settings } from 'lucide-react';
import noUser from '../assets/noUser.png';

import { float, ThemeSpecificIcon, fadeIn, PageContainer } from '../helpers/styles/base';
import { useAuth } from '../ts/AuthContext';

// Анимации
const glow = keyframes`
  0%, 100% { 
    box-shadow:
      0 0 20px ${props => props.theme.colors.primary}40,
      0 0 40px ${props => props.theme.colors.primary}20;
  }
  50% { 
    box-shadow: 
      0 0 30px ${props => props.theme.colors.primary}60,
      0 0 60px ${props => props.theme.colors.primary}30;
  }
`;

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
    /* background-size: 200% 100%; */
    /* animation: ${glow} 3s linear infinite; */
  }

  @media (min-width: 600px) {
    width: 80%;
    max-width: 500px;
  }

  @media (min-width: 992px) {
    width: 50%;
    max-width: 600px;
  }
`;

const UserInfoCard = styled(Card)`
  padding: 25px;
  gap: 20px;
`;


const UserHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 10px;
`;

const AvatarWrapper = styled.div`
  display: flex;
  flex-direction: column;
`

const AvatarContainer = styled.div`
  position: relative;
  display: inline-block;
  cursor: pointer;
  
  &:hover::after {
    opacity: 1;
  }
  
  &::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    transition: opacity 0.3s ease;
  }
`;

const AvatarImage = styled.img`
  width: 70px;
  height: 70px;
  border-radius: 50%;
  border: 2px solid ${props => props.theme.colors.primary};
  object-fit: cover;
  animation: ${float} 3s ease-in-out infinite;
  box-shadow: 0 0 20px ${props => props.theme.colors.primary}50;
`;

const EditIcon = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: white;
  z-index: 2;
  opacity: 0;
  transition: opacity 0.3s ease;
  
  ${AvatarContainer}:hover & {
    opacity: 1;
  }
`;

const UsernameSection = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  color: ${props => props.theme.colors.secondary};
  font-size: 1rem;
  font-weight: 500;
  margin: 0;
  text-shadow: 0 0 10px ${props => props.theme.colors.primary}50;
`;

const UserName = styled.h1`
  color: ${props => props.theme.colors.text};
  font-size: 1.6rem;
  font-weight: 600;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  text-shadow: 0 0 10px ${props => props.theme.colors.primary}50;
`;


const UserRole = styled.h1<{ $roleColor?: string}>`
  color: ${props => props.$roleColor ? props.$roleColor : props.theme.colors.secondary};
  font-size: 1.6rem;
  font-weight: 600;
  margin: 0;
  text-shadow: 0 0 10px ${props => props.theme.colors.text}50;
`


const SettingsButton = styled.button`
  display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 14px 24px;
    border: none;
    border-radius: 10px;
    font-weight: 600;
    font-size: 1rem;
    cursor: pointer;
    transition: all 0.3s ease;
    min-width: 140px;
    background: #00000000;
    color: ${props => props.theme.colors.text};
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
    }
`;



const InfoIcon = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  color: ${props => props.theme.colors.primary};
`;


interface UserData {
  balance: string;
  name?: string;
  last_name?: string;
  username?: string;
  wallet_address: string;
  avatar_s3_url?: string; 
}


export default function Me() {
    const [userData, setUserData] = useState<UserData | null>(null);
    const [showAvatarDialog, setShowAvatarDialog] = useState(false);
    const [showNameDialog, setShowNameDialog] = useState(false);
    const [showLastNameDialog, setShowLastNameDialog] = useState(false);
    const [showUsernameDialog, setShowUsernameDialog] = useState(false);
    const [showChangePasswordDialog, setShowChangePasswordDialog] = useState(false);

    const roles = useAuth()
    useEffect(() => {
      const fetchUserData = async () => {
        try {
          const response = await api.get<UserData>('/v1/me');
          const balance = Number(response.data.balance).toFixed(2);
          response.data.balance = balance;
          setUserData(response.data);
        } catch (err) {
          console.error('Failed to fetch user data:', err);
        }
      }
      fetchUserData();
    }, []);

  const handleAvatarUpdate = (newAvatarUrl: string) => {
    setUserData(prev => prev ? {...prev, avatar_s3_url: newAvatarUrl} : null);
  };

  const handleNameUpdate = (newName: string) => {
    setUserData(prev => prev ? {...prev, name: newName} : null);
  };
  
  const handleLastNameUpdate = (newLastName: string) => {
    setUserData(prev => prev ? {...prev, last_name: newLastName} : null);
  };
  
  const handleUsernameUpdate = (newUsername: string) => {
    setUserData(prev => prev ? {...prev, username: newUsername} : null);
  };
  return (
    <>
      <PageContainer>
        <UserInfoCard>
          <ThemeSpecificIcon variant='primary'/>
          
          <UserHeader>
            <AvatarWrapper>
              <AvatarContainer onClick={() => setShowAvatarDialog(true)}>
                <AvatarImage 
                  src={userData?.avatar_s3_url || noUser} 
                  alt="User Avatar"
                />
                <EditIcon>
                  <Edit size={20} />
                </EditIcon>
              </AvatarContainer>
              <UsernameSection>
                @
                <EditableText
                  value={userData?.username || 'NotSet'}
                  onEdit={() => setShowUsernameDialog(true)}
                />
              </UsernameSection>
            </AvatarWrapper>
            <UserName>
              Привет,{' '}
              <EditableText 
                value={userData?.name || 'SetName'} 
                placeholder="User"
                onEdit={() => setShowNameDialog(true)}
              />
              {' '}
              <EditableText 
                value={userData?.last_name || 'SetLastName'} 
                placeholder="LastName"
                onEdit={() => setShowLastNameDialog(true)}
              />
            </UserName>
            <UserRole $roleColor={roles.roles[0].role_displayed_color}>[{roles.roles[0].role_displayed_name}]</UserRole>
            <SettingsButton
              onClick={() => setShowChangePasswordDialog(true)}
            >
                <InfoIcon>
                  <Settings size={22} />
                </InfoIcon>
                <span>settings</span>
            </SettingsButton>
          </UserHeader>
        </UserInfoCard>

        {showAvatarDialog && userData && (
          <AvatarUpdateDialog
            currentAvatarUrl={userData.avatar_s3_url}
            onClose={() => setShowAvatarDialog(false)}
            onAvatarUpdate={handleAvatarUpdate}
          />
        )}
        {showNameDialog && userData && (
          <EditFieldDialog
            field="name"
            currentValue={userData.name || 'null'}
            onClose={() => setShowNameDialog(false)}
            onUpdate={handleNameUpdate}
          />
        )}

        {showLastNameDialog && userData && (
          <EditFieldDialog
            field="last_name" 
            currentValue={userData.last_name || 'null'}
            onClose={() => setShowLastNameDialog(false)}
            onUpdate={handleLastNameUpdate}
          />
        )}

        {showUsernameDialog && userData && (
          <EditFieldDialog
            field="username"
            currentValue={userData.username || 'null'}
            onClose={() => setShowUsernameDialog(false)}
            onUpdate={handleUsernameUpdate}
          />
        )}
        {showChangePasswordDialog && (
          <ChangePasswordDialog
            onClose={() => setShowChangePasswordDialog(false)}
            onPasswordChangeSuccess={() => {
              // Дополнительные действия при успешной смене пароля
              console.log('Password changed successfully');
            }}
          />
        )}

      </PageContainer>
      
      <ThemeSwitcher />
      <Navigation />
    </>
  );
}