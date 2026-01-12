import { useState, useEffect } from 'react';
import styled, { keyframes } from 'styled-components';
import Navigation from '../../components/Navigation/Navi';
import api from '../../ts/api';
import DepositDialog from '../../components/DepositDialog/DepositDialog';
import WithdrawDialog from '../../components/DialogWithdraw/WithdrawDialog';
import { BanknoteArrowDown, BanknoteArrowUp, Wallet, Crown, Flame } from 'lucide-react';
import { GiVolcano } from 'react-icons/gi';
import noUser from '../assets/noUser.png';

// Анимации для вулканической темы
const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

const lavaGlow = keyframes`
  0%, 100% { 
    box-shadow: 
      0 0 10px #ff6b6b,
      0 0 20px #ff6b6b,
      0 0 30px #ff4500,
      0 0 40px #ff4500;
  }
  50% { 
    box-shadow: 
      0 0 15px #ff6b6b,
      0 0 30px #ff6b6b,
      0 0 45px #ff4500,
      0 0 60px #ff4500;
  }
`;

const float = keyframes`
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-5px); }
`;

const lavaFlow = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

const emberFloat = keyframes`
  0%, 100% { 
    transform: translateY(0px) rotate(0deg);
    opacity: 0.7;
  }
  25% { 
    transform: translateY(-20px) rotate(90deg);
    opacity: 1;
  }
  50% { 
    transform: translateY(-40px) rotate(180deg);
    opacity: 0.7;
  }
  75% { 
    transform: translateY(-20px) rotate(270deg);
    opacity: 1;
  }
`;

// Стилизованные компоненты для вулканической темы
const PageContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  min-height: 100vh;
  background: linear-gradient(135deg, #1a1a1a 0%, #2d1e1e 30%, #4a2525 70%, #2d1e1e 100%);
  padding: 20px;
  animation: ${fadeIn} 0.8s ease-out;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: 
      radial-gradient(circle at 20% 80%, rgba(255, 107, 107, 0.1) 0%, transparent 50%),
      radial-gradient(circle at 80% 20%, rgba(245, 208, 98, 0.1) 0%, transparent 50%),
      radial-gradient(circle at 40% 40%, rgba(255, 69, 0, 0.05) 0%, transparent 50%);
    pointer-events: none;
  }
`;

const LavaBackground = styled.div`
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 100px;
  background: linear-gradient(90deg, 
    transparent 0%,
    #ff4500 20%,
    #ff6b6b 50%,
    #ff4500 80%,
    transparent 100%
  );
  opacity: 0.3;
  filter: blur(10px);
  animation: ${lavaFlow} 8s ease-in-out infinite;
`;

const Ember = styled.div<{ delay: number; duration: number; left: number }>`
  position: absolute;
  width: 4px;
  height: 4px;
  background: #f5d062;
  border-radius: 50%;
  top: 100%;
  left: ${props => props.left}%;
  animation: ${emberFloat} ${props => props.duration}s linear infinite ${props => props.delay}s;
  box-shadow: 0 0 10px #f5d062, 0 0 20px #f5d062;
`;

const Card = styled.div`
  display: flex;
  flex-direction: column;
  margin: 15px;
  background: rgba(45, 30, 30, 0.7);
  backdrop-filter: blur(15px);
  border-radius: 16px;
  border: 1px solid rgba(255, 107, 107, 0.3);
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
    background: linear-gradient(90deg, #ff6b6b, #f5d062, #ff4500, #ff6b6b);
    background-size: 200% 100%;
    animation: ${lavaFlow} 3s linear infinite;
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

const JackpotCard = styled(Card)`
  padding: 25px;
  text-align: center;
  animation: ${lavaGlow} 2s ease-in-out infinite;
  position: relative;
`;

const UserHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 10px;
`;

const UserAvatar = styled.img`
  width: 70px;
  height: 70px;
  border-radius: 50%;
  border: 2px solid #ff6b6b;
  object-fit: cover;
  animation: ${float} 3s ease-in-out infinite;
  box-shadow: 
    0 0 20px rgba(255, 107, 107, 0.6),
    inset 0 0 20px rgba(255, 107, 107, 0.2);
`;

const UserName = styled.h1`
  color: #f5d062;
  font-size: 1.6rem;
  font-weight: 600;
  margin: 0;
  text-shadow: 
    0 0 10px rgba(245, 208, 98, 0.7),
    0 2px 4px rgba(0, 0, 0, 0.5);
  font-family: 'Arial', sans-serif;
`;

const BalanceSection = styled.div`
  background: linear-gradient(135deg, rgba(74, 37, 37, 0.8) 0%, rgba(45, 30, 30, 0.9) 100%);
  border-radius: 12px;
  padding: 20px;
  border: 1px solid rgba(255, 107, 107, 0.4);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 107, 107, 0.1), transparent);
    animation: ${lavaFlow} 6s ease-in-out infinite;
  }
`;

const BalanceAmount = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #ff6b6b;
  font-size: 2.2rem;
  font-weight: bold;
  margin-bottom: 20px;
  text-shadow: 
    0 0 15px rgba(255, 107, 107, 0.8),
    0 0 30px rgba(255, 107, 107, 0.4);
  font-family: 'Courier New', monospace;
`;

const BalanceButtons = styled.div`
  display: flex;
  gap: 15px;
  justify-content: center;
`;

const BalanceButton = styled.button<{ variant: 'dep' | 'withdraw' }>`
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
  background: ${props => 
    props.variant === 'dep' 
      ? 'linear-gradient(135deg, #f5d062, #ffa726)'
      : 'linear-gradient(135deg, #ff6b6b, #ff4500)'
  };
  color: #2d1e1e;
  box-shadow: 
    0 4px 20px rgba(0, 0, 0, 0.4),
    0 0 15px ${props => 
      props.variant === 'dep' 
        ? 'rgba(245, 208, 98, 0.5)'
        : 'rgba(255, 107, 107, 0.5)'
    };
  font-family: 'Arial', sans-serif;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent);
    transition: left 0.5s;
  }

  &:hover {
    transform: translateY(-3px);
    box-shadow: 
      0 8px 25px rgba(0, 0, 0, 0.6),
      0 0 25px ${props => 
        props.variant === 'dep' 
          ? 'rgba(245, 208, 98, 0.7)'
          : 'rgba(255, 107, 107, 0.7)'
      };
    
    &::before {
      left: 100%;
    }
  }

  &:active {
    transform: translateY(-1px);
  }

  &:disabled {
    background: #4a2525;
    color: #7a5a5a;
    transform: none;
    box-shadow: none;
    cursor: not-allowed;
  }
`;

const JackpotTitle = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #f5d062;
  font-size: 1.6rem;
  font-weight: bold;
  margin-bottom: 15px;
  text-shadow: 
    0 0 10px rgba(245, 208, 98, 0.7),
    0 2px 4px rgba(0, 0, 0, 0.5);
`;

const JackpotAmount = styled.div`
  color: #ff6b6b;
  font-size: 2.8rem;
  font-weight: bold;
  text-shadow: 
    0 0 20px rgba(255, 107, 107, 0.8),
    0 0 40px rgba(255, 107, 107, 0.4),
    0 0 60px rgba(255, 69, 0, 0.3);
  animation: ${float} 2s ease-in-out infinite;
  font-family: 'Courier New', monospace;
  letter-spacing: 2px;
`;

const FireIcon = styled(Flame)`
  position: absolute;
  color: #ff6b6b;
  opacity: 0.6;
  
  &:nth-child(1) {
    top: 15px;
    left: 15px;
    animation: ${float} 3s ease-in-out infinite;
  }
  
  &:nth-child(2) {
    bottom: 15px;
    right: 15px;
    animation: ${float} 3s ease-in-out infinite 1.5s;
  }
`;

const VolcanoIcon = styled(GiVolcano)`
  position: absolute;
  color: #f5d062;
  opacity: 0.4;
  bottom: 10px;
  left: 50%;
  transform: translateX(-50%);
  animation: ${float} 4s ease-in-out infinite;
`;

// Компонент для создания частиц угольков
const Embers: React.FC = () => {
  const embers = Array.from({ length: 15 }, (_, i) => ({
    id: i,
    delay: Math.random() * 5,
    duration: 3 + Math.random() * 4,
    left: Math.random() * 100
  }));

  return (
    <>
      {embers.map(ember => (
        <Ember
          key={ember.id}
          delay={ember.delay}
          duration={ember.duration}
          left={ember.left}
        />
      ))}
    </>
  );
};

interface UserData {
  balance: number;
  name: string;
  wallet_address: string;
  avatar_s3_url?: string; 
}

export default function Me() {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [showDepositDialog, setShowDepositDialog] = useState(false);
  const [showWithdrawDialog, setShowWithdrawDialog] = useState(false);
  
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await api.get<UserData>('/v1/me');
        setUserData(response.data);
      } catch (err) {
        console.error('Failed to fetch user data:', err);
      }
    };
    fetchUserData();
  }, []);

  const handleWithdrawSuccess = async (amount: number) => {
    const userResponse = await api.get<UserData>('/v1/me');
    setUserData(userResponse.data);
  };

  const handleDepositSuccess = async (amount: number) => {
    const userResponse = await api.get<UserData>('/v1/me');
    setUserData(userResponse.data);
  };

  const handleWalletAddressUpdate = (newAddress: string) => {
    setUserData(prev => prev ? {...prev, wallet_address: newAddress} : null);
  };

  return (
    <>
      <PageContainer>
        <LavaBackground />
        <Embers />
        
        <UserInfoCard>
          <FireIcon size={28} />
          <FireIcon size={28} />
          
          <UserHeader>
            <UserAvatar 
              src={userData?.avatar_s3_url || noUser} 
              alt="User Avatar"
            />
            <UserName>Hi, {userData?.name || 'User'}</UserName>
          </UserHeader>
          
          <BalanceSection>
            <BalanceAmount>
              <Wallet size={36} />
              {userData?.balance?.toLocaleString() || '0'}
            </BalanceAmount>
            
            <BalanceButtons>
              <BalanceButton
                variant='dep'
                onClick={() => setShowDepositDialog(true)}
              >
                <BanknoteArrowUp size={22} />
                Deposit
              </BalanceButton>
              
              <BalanceButton
                variant='withdraw'
                onClick={() => setShowWithdrawDialog(true)}
              >
                <BanknoteArrowDown size={22} />
                Withdraw
              </BalanceButton>
            </BalanceButtons>
          </BalanceSection>
        </UserInfoCard>

        <JackpotCard>
          <FireIcon size={32} />
          <FireIcon size={32} />
          <VolcanoIcon size={40} />
          <JackpotTitle>
            <Crown size={30} />
            JackPot
          </JackpotTitle>
          <JackpotAmount>696,969</JackpotAmount>
        </JackpotCard>

        {showDepositDialog && userData && (
          <DepositDialog
            walletAddress={userData.wallet_address}
            onClose={() => setShowDepositDialog(false)}
            onDepositSuccess={handleDepositSuccess}
            onWalletAddressUpdate={handleWalletAddressUpdate}
          />
        )}
        
        {showWithdrawDialog && userData && (
          <WithdrawDialog
            walletAddress={userData.wallet_address}
            onClose={() => setShowWithdrawDialog(false)}
            onWithdrawSuccess={handleWithdrawSuccess}
          />
        )}
      </PageContainer>
      
      <Navigation />
    </>
  );
}