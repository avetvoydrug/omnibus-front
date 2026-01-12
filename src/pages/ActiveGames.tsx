// pages/ActiveGames.tsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import styled, { keyframes } from 'styled-components';
import { Crown, Users, Clock, DollarSign, Loader } from 'lucide-react';

import Navigation from '../components/Navigation/Navi';
import { ThemeSwitcher } from '../components/ThemeSwitcher/ThemeSwitcher';
import api from '../ts/api';
import { ThemeSpecificIcon, PageContainer, Title } from '../helpers/styles/base';

// Анимации

const slideUp = keyframes`
  from { 
    opacity: 0; 
    transform: translateY(30px); 
  }
  to { 
    opacity: 1; 
    transform: translateY(0); 
  }
`;

const pulse = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
`;

// Стилизованные компоненты

const RoomsContainer = styled.div`
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  gap: 20px;
  width: 95%;
  max-width: 600px;
  max-height: 70vh;
  padding: 20px;
  background: ${props => props.theme.colors.card};
  backdrop-filter: blur(15px);
  border-radius: 20px;
  border: 1px solid ${props => props.theme.colors.primary}30;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 3px;
  }

  &::-webkit-scrollbar-thumb {
    background: ${props => props.theme.colors.primary}50;
    border-radius: 3px;
  }

  &::-webkit-scrollbar-thumb:hover {
    background: ${props => props.theme.colors.primary}80;
  }
`;

const RoomCard = styled.div`
  background: linear-gradient(
    135deg,
    ${props => props.theme.colors.card} 0%,
    rgba(0, 0, 0, 0.4) 100%
  );
  border: 1px solid ${props => props.theme.colors.primary}40;
  border-radius: 16px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  animation: ${slideUp} 0.5s ease-out;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(
      90deg,
      transparent,
      ${props => props.theme.colors.primary}15,
      transparent
    );
    transition: left 0.5s ease;
  }

  &:hover {
    transform: translateY(-4px);
    border-color: ${props => props.theme.colors.primary}80;
    box-shadow: 
      0 8px 25px rgba(0, 0, 0, 0.4),
      0 0 20px ${props => props.theme.colors.primary}30;

    &::before {
      left: 100%;
    }
  }

  &:active {
    transform: translateY(-2px);
  }
`;

const RoomHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid ${props => props.theme.colors.primary}30;
`;

const RoomName = styled.span`
  font-size: 1.4rem;
  font-weight: bold;
  color: ${props => props.theme.colors.primary};
  text-shadow: 0 0 10px ${props => props.theme.colors.primary}50;
`;

const RoomStatus = styled.span<{ $status: string }>`
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: bold;
  color: white;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  background: ${props => {
    switch (props.$status) {
        case 'waiting':
            return `linear-gradient(135deg, ${props.theme.colors.primary}, ${props.theme.colors.secondary})`;
        case 'playing':
            return `linear-gradient(135deg, ${props.theme.colors.primary}, ${props.theme.colors.accent_secondary})`;
        case 'game accepting':
            return `linear-gradient(135deg, ${props.theme.colors.accent_secondary}, ${props.theme.colors.primary})`;
        default:
            return `linear-gradient(135deg, #9E9E9E, #757575)`;
    }
  }};
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
  transition: transform 0.2s ease;

  ${RoomCard}:hover & {
    transform: scale(1.05);
  }
`;

const RoomDetails = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
`;

const RoomDetail = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
  color: ${props => props.theme.colors.text}90;
`;

const RoomValue = styled.span`
  color: ${props => props.theme.colors.primary};
  font-weight: bold;
  font-size: 1rem;
  text-shadow: 0 0 8px ${props => props.theme.colors.primary}30;
`;

const IconWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  color: ${props => props.theme.colors.primary};
`;

const LoadingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 40px;
  color: ${props => props.theme.colors.primary};
`;

const LoadingText = styled.div`
  font-size: 1.2rem;
  color: ${props => props.theme.colors.text};
  animation: ${pulse} 2s ease-in-out infinite;
`;

const NoRooms = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 40px;
  color: ${props => props.theme.colors.text}90;
  text-align: center;
`;

const NoRoomsIcon = styled(Crown)`
  width: 48px;
  height: 48px;
  color: ${props => props.theme.colors.primary};
  opacity: 0.7;
`;

const NoRoomsText = styled.div`
  font-size: 1.2rem;
  color: ${props => props.theme.colors.text};
`;

const RefreshIndicator = styled.div`
  font-size: 0.8rem;
  color: ${props => props.theme.colors.text}60;
  text-align: center;
  margin-top: 8px;
`;

interface Room {
  id: string;
  room_name: string;
  status: string;
  count_players: number;
  bet_amount: number;
  creator: number;
  created_at: number;
  game_started_at: number;
  current_winner: number;
  players: string[];
  ready_players: string[];
}

export default function ActiveGames() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const response = await api.get<Room[]>('/v1/active-games');
      setRooms([...response.data]);
    } catch (error) {
      console.error('Failed to fetch rooms:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
    const intervalId = setInterval(fetchRooms, 15000);
    
    return () => clearInterval(intervalId);
  }, []);

  const handleRoomClick = (roomId: string) => {
    navigate(`/room/${roomId}`);
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <>
      <PageContainer>
        <Title>Active Games</Title>
        
        <RoomsContainer>
          {loading ? (
            <LoadingContainer>
              <Loader size={32} className="spinner" />
              <LoadingText>Loading rooms...</LoadingText>
            </LoadingContainer>
          ) : rooms.length === 0 ? (
            <NoRooms>
              <NoRoomsIcon />
              <NoRoomsText>No active rooms available</NoRoomsText>
              <RefreshIndicator>Rooms refresh every 15 seconds</RefreshIndicator>
            </NoRooms>
          ) : (
            <>
              {rooms.map((room, index) => (
                <RoomCard
                  key={room.id}
                  onClick={() => handleRoomClick(room.id)}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <ThemeSpecificIcon variant='primary'/>
                  
                  <RoomHeader>
                    <RoomName>Room: {room.room_name}</RoomName>
                    <RoomStatus $status={room.status}>
                      {room.status}
                    </RoomStatus>
                  </RoomHeader>
                  
                  <RoomDetails>
                    <RoomDetail>
                      <IconWrapper>
                        <DollarSign size={16} />
                      </IconWrapper>
                      <span>Bet:</span>
                      <RoomValue>${room.bet_amount}</RoomValue>
                    </RoomDetail>
                    
                    <RoomDetail>
                      <IconWrapper>
                        <Users size={16} />
                      </IconWrapper>
                      <span>Players:</span>
                      <RoomValue>
                        {room.players.length}/{room.count_players}
                      </RoomValue>
                    </RoomDetail>
                    
                    <RoomDetail>
                      <IconWrapper>
                        <Clock size={16} />
                      </IconWrapper>
                      <span>Created:</span>
                      <RoomValue>
                        {formatTime(room.created_at)}
                      </RoomValue>
                    </RoomDetail>
                    
                    <RoomDetail>
                      <IconWrapper>
                        <Crown size={16} />
                      </IconWrapper>
                      <span>Ready:</span>
                      <RoomValue>
                        {room.ready_players.length}
                      </RoomValue>
                    </RoomDetail>
                  </RoomDetails>
                </RoomCard>
              ))}
              <RefreshIndicator>
                Auto-refreshing... Last updated: {new Date().toLocaleTimeString()}
              </RefreshIndicator>
            </>
          )}
        </RoomsContainer>
      </PageContainer>
      
      <ThemeSwitcher />
      <Navigation />
    </>
  );
}