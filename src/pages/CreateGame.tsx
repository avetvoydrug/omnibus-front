// pages/CreateGame.tsx
import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import styled, { keyframes, css } from 'styled-components';
import { Plus, Users, DollarSign, Wallet, AlertCircle, Loader, Hash } from 'lucide-react';

import Navigation from '../components/Navigation/Navi';
import { ThemeSpecificIcon, fadeIn, PageContainer, Title } from '../helpers/styles/base';
import { ThemeSwitcher } from '../components/ThemeSwitcher/ThemeSwitcher';
import api from '../ts/api';

// Анимации

const slideIn = keyframes`
  from { 
    opacity: 0; 
    transform: translateX(-20px); 
  }
  to { 
    opacity: 1; 
    transform: translateX(0); 
  }
`;

const pulse = keyframes`
  0%, 100% { 
    transform: scale(1);
  }
  50% { 
    transform: scale(1.05);
  }
`;

// Стилизованные компоненты

const Card = styled.div`
  display: flex;
  flex-direction: column;
  margin: 15px;
  background: ${props => props.theme.colors.card};
  backdrop-filter: blur(15px);
  border-radius: 20px;
  border: 1px solid ${props => props.theme.colors.primary}30;
  width: 95%;
  max-width: 500px;
  padding: 30px;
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
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 25px;
  width: 100%;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const Label = styled.label`
  display: flex;
  align-items: center;
  gap: 8px;
  color: ${props => props.theme.colors.text};
  font-weight: 600;
  font-size: 1rem;
`;

const InputWrapper = styled.div`
  position: relative;
  display: flex;
  align-items: center;
`;

const Input = styled.input`
  width: 100%;
  padding: 15px 20px 15px 50px;
  background: rgba(0, 0, 0, 0.3);
  border: 2px solid ${props => props.theme.colors.primary}40;
  border-radius: 12px;
  color: ${props => props.theme.colors.text};
  font-size: 1rem;
  font-weight: 500;
  transition: all 0.3s ease;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
    box-shadow: 0 0 0 3px ${props => props.theme.colors.primary}30;
  }

  &:hover {
    border-color: ${props => props.theme.colors.primary}60;
  }

  &::placeholder {
    color: ${props => props.theme.colors.text}60;
  }
`;

const Select = styled.select`
    width: 100%;
    padding: 15px 20px 15px 50px;
    background: rgba(0, 0, 0, 0.3);
    border: 2px solid ${props => props.theme.colors.primary}40;
    border-radius: 12px;
    color: ${props => props.theme.colors.text};
    font-size: 1rem;
    font-weight: 500;
    transition: all 0.3s ease;
    cursor: pointer;

    &::-webkit-select-placeholder {
        color: ${props => props.theme.colors.text}60;
    }

    &:focus {
        outline: none;
        border-color: ${props => props.theme.colors.primary};
        box-shadow: 0 0 0 3px ${props => props.theme.colors.primary}30;
    }

    &:hover {
        border-color: ${props => props.theme.colors.primary}60;
    }

    option {
        background: ${props => props.theme.colors.card};
        color: ${props => props.theme.colors.text};
        padding: 10px;
    }
`;

const IconWrapper = styled.div`
  position: absolute;
  left: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${props => props.theme.colors.primary};
  z-index: 2;
`;

const BalanceInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 10px;
  color: ${props => props.theme.colors.text}90;
  font-size: 0.9rem;
  margin-top: 5px;
  animation: ${slideIn} 0.4s ease-out;
`;

const ErrorContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 15px;
  background: linear-gradient(135deg, #ff6b6b20, #ff450020);
  border: 1px solid #ff6b6b;
  border-radius: 12px;
  color: #ff6b6b;
  font-weight: 600;
  animation: ${slideIn} 0.4s ease-out;
`;

const CreateButton = styled.button<{ disabled: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 18px 30px;
  border: none;
  border-radius: 16px;
  font-weight: bold;
  font-size: 1.1rem;
  cursor: ${props => props.disabled ? 'not-allowed' : 'pointer'};
  transition: all 0.3s ease;
  background: ${props => props.disabled 
    ? 'linear-gradient(135deg, #666, #444)' 
    : `linear-gradient(135deg, ${props.theme.colors.primary}, ${props.theme.colors.secondary})`
  };
  color: ${props => props.disabled ? '#999' : '#000'};
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  margin-top: 10px;
  position: relative;
  overflow: hidden;

  ${props => !props.disabled && css`
    &:hover {
      transform: translateY(-3px);
      box-shadow: 0 8px 25px ${props.theme.colors.primary}40;
      animation: ${pulse} 0.6s ease-in-out;
    }

    &:active {
      transform: translateY(-1px);
    }
  `}

  ${props => props.disabled && `
    opacity: 0.6;
  `}
`;

const LoadingSpinner = styled(Loader)`
  animation: spin 1s linear infinite;
  
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
`;

const QuickAmounts = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-top: 10px;
`;

const QuickAmountButton = styled.button<{ $isActive: boolean }>`
    padding: 10px;
    background: ${props => props.$isActive 
        ? `linear-gradient(135deg, ${props.theme.colors.primary}40, ${props.theme.colors.secondary}40)` 
        : 'rgba(0, 0, 0, 0.2)'
    };
    border: 1px solid ${props => props.$isActive 
        ? props.theme.colors.primary 
        : props.theme.colors.primary}30;
    border-radius: 8px;
    color: ${props => props.theme.colors.text};
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;

    &:hover {
        background: ${props => props.theme.colors.primary}20;
        border-color: ${props => props.theme.colors.primary}60;
    }
`;


const RoomNameHint = styled.div`
  font-size: 0.8rem;
  color: ${props => props.theme.colors.text}60;
  margin-top: 5px;
  font-style: italic;
`;

interface UserData {
  id: string;
  name?: string;
  balance: number;
}

interface RoomData {
  room_name?: string;
  room_id: string;
  bet_amount: number;
}

const quickAmounts = [10, 50, 100, 200, 500, 1000];
const quickPlayerCounts = [2, 3, 4, 5, 6, 7]

export default function CreateGame() {
  const [amount, setAmount] = useState<number | null>(null);
  const [playersCount, setPlayersCount] = useState<number>(3);
  const [roomName, setRoomName] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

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

  const adjustAmount = useCallback(() => {
    if (userData?.balance && amount && amount > userData.balance) {
      setAmount(userData.balance);
    }
  }, [userData?.balance, amount]);

  useEffect(() => {
    adjustAmount();
  }, [userData?.balance, amount, adjustAmount]);

  const handleQuickAmount = (quickAmount: number) => {
    if (!userData) return;
    
    const maxAmount = Math.min(quickAmount, userData.balance);
    setAmount(maxAmount);
    setError(null);
  };
  const handleQuickCountPlayers = (quickCountPlayers: number) => {
      let amount = Math.min(quickCountPlayers, 6);
      amount = Math.max(quickCountPlayers, 2);
      setPlayersCount(amount);
      setError(null);
  };

  const handleSubmit = async () => {
    if (!amount) {
      setError('Please set bet amount!');
      return;
    }
    if (amount <= 0) {
      setError('Bet amount must be positive');
      return;
    }

    if (!userData || userData.balance < amount) {
      setError('Not enough balance');
      return;
    }
    if (roomName && roomName.length < 3 || roomName.length > 50) {
      setError('The `room name` must match length `3 < RoomName < 50`!');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
        const response = await api.post<RoomData>('/v1/create-room', {
            amount: amount,
            count_players: playersCount,
            room_name: roomName
        });

        if (response.data?.room_id) {
            navigate(`/room/${response.data.room_id}`);
        } else {
            setError('Failed to create room');
        }
      } 
    catch (err: unknown) {
        console.error('Room creation error:', err);
        let errorMessage = `Room creation failed`;
      
        if (typeof err === 'object' && err !== null && 'response' in err) {
          const axiosError = err as { response?: { data?: { message?: string } } };
          errorMessage = axiosError.response?.data?.message || errorMessage;
        }
      
        setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <PageContainer>
        <Card>
          <ThemeSpecificIcon variant='primary' />
          
          <Title>Create Game</Title>
          
          <Form>
            <FormGroup>
              <Label>
                <DollarSign size={18} />
                Bet Amount
              </Label>
              
              <InputWrapper>
                <IconWrapper>
                  <DollarSign size={20} />
                </IconWrapper>
                <Input 
                  type='number'
                  step={10}
                  min={10}
                  max={userData?.balance}
                  value={amount || ''}
                  placeholder={`Enter amount...`}
                  onChange={(e) => {
                    const value = Math.max(0, Number(e.target.value));
                    setAmount(value || null);
                    setError(null);
                  }}
                />
              </InputWrapper>

              {userData && (
                <BalanceInfo>
                  <Wallet size={16} />
                  Your Balance: {userData.balance.toLocaleString()} $
                </BalanceInfo>
              )}

              <QuickAmounts>
                {quickAmounts.map(quickAmount => (
                  <QuickAmountButton
                    key={quickAmount}
                    $isActive={amount === quickAmount}
                    onClick={() => handleQuickAmount(quickAmount)}
                    type="button"
                  >
                    ${quickAmount}
                  </QuickAmountButton>
                ))}
              </QuickAmounts>
            </FormGroup>

            <FormGroup>
              <Label>
                <Users size={18} />
                Players Count
              </Label>
              
              <QuickAmounts>
                {quickPlayerCounts.map(quickPlayerCount => (
                  <QuickAmountButton
                    key={quickPlayerCount}
                    $isActive={playersCount === quickPlayerCount}
                    onClick={() => handleQuickCountPlayers(quickPlayerCount)}
                    type="button"
                  >
                    {quickPlayerCount}
                  </QuickAmountButton>
                ))}
              </QuickAmounts>
            </FormGroup>

            <FormGroup>
              <Label>
                <Hash size={18} />
                Room Name (Optional)
              </Label>
              <RoomNameHint>
                Leave empty for auto-generated name
              </RoomNameHint>
              
              <InputWrapper>
                <IconWrapper>
                  <Hash size={20} />
                </IconWrapper>
                <Input 
                  type='text'
                  value={roomName}
                  placeholder='Enter room name...'
                  onChange={(e) => setRoomName(e.target.value)}
                  maxLength={50}
                  minLength={3}
                />
              </InputWrapper>
            </FormGroup>

            {error && (
              <ErrorContainer>
                <AlertCircle size={20} />
                {error}
              </ErrorContainer>
            )}
          </Form>

          <CreateButton
            onClick={handleSubmit}
            disabled={isSubmitting || !userData || !amount}
          >
            {isSubmitting ? (
              <>
                <LoadingSpinner size={20} />
                Creating...
              </>
            ) : (
              <>
                <Plus size={20} />
                Create Room
              </>
            )}
          </CreateButton>
        </Card>
      </PageContainer>
      <ThemeSwitcher />
      <Navigation />
    </>
  );
}