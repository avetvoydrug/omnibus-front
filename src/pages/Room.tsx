// pages/Room.tsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styled, { css, keyframes } from 'styled-components';
import { LogOut, Clock, Users, DollarSign, Wifi, WifiOff, Crown } from 'lucide-react';

import { wsClient } from '../ts/WsClient';
import { ThemeSwitcher } from '../components/ThemeSwitcher/ThemeSwitcher';
import ErrorBox from '../components/error';
import Roulette from '../components/Room/Roulette';
import RouletteOff from '../components/Room/RouletteOff';
import type { Player, RoomInfo, RouletteData, BalanceBag, WSMessage } from '../components/Room/RoomTypes';
import noUser from '../assets/noUser.png';
import { fadeIn } from '../helpers/styles/base';
import { useNotification } from '../components/contexts/Notifications';

const API_WS_URL = import.meta.env.VITE_API_WS_URL;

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
    box-shadow: 0 0 0 0 ${props => props.theme.colors.primary}80;
  }
  50% { 
    box-shadow: 0 0 0 8px ${props => props.theme.colors.primary}00;
  }
`;

const glow = keyframes`
  0%, 100% { 
    filter: brightness(1);
  }
  50% { 
    filter: brightness(1.3);
  }
`;

// Стилизованные компоненты
const PageContainer = styled.div`
  display: grid;
  grid-template-rows: auto auto 1fr auto;
  width: 100%;
  min-height: 100vh;
  background: ${props => props.theme.colors.background};
  padding: 20px;
  gap: 20px;
  animation: ${fadeIn} 0.8s ease-out;
`;

const Header = styled.div`
  display: grid;
  grid-template-columns: 0.5fr 1fr 0.5fr;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  background: ${props => props.theme.colors.card};
  backdrop-filter: blur(15px);
  border-radius: 20px;
  border: 1px solid ${props => props.theme.colors.primary}30;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
`;

const LeaveButton = styled.button<{ disabled: boolean }>`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  border: none;
  border-radius: 12px;
  font-weight: 600;
  cursor: ${props => props.disabled ? 'not-allowed' : 'pointer'};
  transition: all 0.3s ease;
  background: ${props => props.disabled 
    ? 'linear-gradient(135deg, #666, #444)' 
    : 'linear-gradient(135deg, #ff6b6b, #ff4500)'
  };
  color: white;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  opacity: ${props => props.disabled ? 0.6 : 1};

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(255, 107, 107, 0.4);
  }

  &:active:not(:disabled) {
    transform: translateY(0);
  }
`;

const RoomTitle = styled.div`
  text-align: center;
  color: ${props => props.theme.colors.primary};
  font-size: 1.5rem;
  font-weight: bold;
  text-shadow: 0 0 10px ${props => props.theme.colors.primary}50;
`;

const BetAmount = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  justify-self: end;
  color: ${props => props.theme.colors.secondary};
  font-size: 1.2rem;
  font-weight: bold;
`;

const ConnectionStatus = styled.div<{ $connected: boolean }>`
  display: flex;
  align-items: center;
  gap: 8px;
  justify-self: center;
  color: ${props => props.$connected ? props.theme.colors.secondary : '#ff6b6b'};
  font-size: 0.9rem;
  font-weight: 500;
`;

const PlayersContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 20px;
  padding: 20px;
  background: ${props => props.theme.colors.card};
  backdrop-filter: blur(15px);
  border-radius: 20px;
  border: 1px solid ${props => props.theme.colors.primary}30;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
`;

const PlayerBox = styled.div<{ $isCurrent?: boolean; $hasTimer?: boolean; $isReady?: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px;
  border-radius: 16px;
  background: ${props => props.$isCurrent 
    ? `linear-gradient(135deg, ${props.theme.colors.primary}20, ${props.theme.colors.secondary}20)` 
    : 'rgba(0, 0, 0, 0.2)'
  };
  border: 2px solid ${props => {
    if (props.$isReady) return props.theme.colors.secondary;
    if (props.$hasTimer) return props.theme.colors.primary;
    return 'transparent';
  }};
  transition: all 0.3s ease;
  animation: ${slideIn} 0.5s ease-out;

  ${props => props.$isReady && css`animation: ${glow} 2s ease-in-out infinite;`}

  ${props => props.$hasTimer && !props.$isReady && css`animation: ${pulse} 2s ease-in-out infinite;`}
`;

const PlayerAvatar = styled.img<{ $hasTimer?: boolean; $isReady?: boolean }>`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid ${props => {
    if (props.$isReady) return props.theme.colors.secondary;
    if (props.$hasTimer) return props.theme.colors.primary;
    return `${props.theme.colors.primary}30`;
  }};
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
`;

const EmptySlot = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 16px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.05);
  border: 2px dashed ${props => props.theme.colors.primary}30;
  color: ${props => props.theme.colors.text}60;
  font-size: 0.9rem;
`;

const PlayerName = styled.div`
  color: ${props => props.theme.colors.text};
  font-weight: 600;
  text-align: center;
  max-width: 100px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const PlayerStatus = styled.div<{ $isReady?: boolean }>`
  color: ${props => props.$isReady ? props.theme.colors.secondary : props.theme.colors.text}80;
  font-size: 0.8rem;
  font-weight: ${props => props.$isReady ? 'bold' : 'normal'};
`;

const Footer = styled.div`
  display: grid;
  grid-template-columns: 0.5fr 1fr 0.5fr;
  align-items: center;
  gap: 20px;
  padding: 20px;
  background: ${props => props.theme.colors.card};
  backdrop-filter: blur(15px);
  border-radius: 20px 20px 0 0;
  border: 1px solid ${props => props.theme.colors.primary}30;
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.3);
`;

const ReadyButton = styled.button<{ disabled: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 16px 32px;
  border: none;
  border-radius: 16px;
  font-weight: bold;
  font-size: 1rem;
  cursor: ${props => props.disabled ? 'not-allowed' : 'pointer'};
  transition: all 0.3s ease;
  background: ${props => props.disabled 
    ? 'linear-gradient(135deg, #666, #444)' 
    : 'linear-gradient(135deg, #4ECDC4, #44A08D)'
  };
  color: ${props => props.disabled ? '#999' : '#000'};
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  min-width: 160px;

  &:hover:not(:disabled) {
    transform: translateY(-3px);
    box-shadow: 0 8px 25px rgba(78, 205, 196, 0.4);
  }

  &:active:not(:disabled) {
    transform: translateY(-1px);
  }
`;

const InfoPanel = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: flex-end;
  color: ${props => props.theme.colors.text};
`;

const Balance = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 1.1rem;
  font-weight: bold;
  color: ${props => props.theme.colors.primary};
`;

const Timer = styled.div<{ $critical: boolean }>`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 1rem;
  font-weight: bold;
  color: ${props => props.$critical ? '#ff6b6b' : props.theme.colors.secondary};
  animation: ${props => props.$critical ? pulse : 'none'} 1s ease-in-out infinite;
`;

const GameArea = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${props => props.theme.colors.card};
  backdrop-filter: blur(15px);
  border-radius: 20px;
  border: 1px solid ${props => props.theme.colors.primary}30;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  overflow: hidden;
`;

export default function Room() {
    const { roomId } = useParams<{ roomId: string }>();
    const navigate = useNavigate();
    const {showNotification} = useNotification();

    const [players, setPlayers] = useState<Player[]>([]);
    const [roomInfo, setRoomInfo] = useState<RoomInfo | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [timer, setTimer] = useState<{endsAt: number, duration: number} | null>(null);
    const [timeLeft, setTimeLeft] = useState<number | null>(null);
    const [showRoulette, setShowRoulette] = useState(false);
    const [rouletteData, setRouletteData] = useState<RouletteData | null>(null);
    const [balanceBag, setBalanceBag] = useState<BalanceBag | null>(null);

    useEffect(() => {
        if (!timer) {
            setTimeLeft(null);
            return;
        }

        const interval = setInterval(() => {
            const remaining = Math.max(0, timer.endsAt - Date.now() / 1000);
            setTimeLeft(remaining);

            if (remaining <= 0) {
                clearInterval(interval);
                setTimer(null);
            }
        }, 200);

        return () => clearInterval(interval);
    }, [timer]);

  useEffect(() => {
      console.log('RoomPage mounted with roomId:', roomId);
      let unsubscribe: () => void;
      let unsubscribeClose: () => void;

      const connectToRoom = async () => {
          try {
              if (!roomId) {
                  console.log(`roomId=${roomId}`)
                  throw new Error('Room ID is missing');
              }
              // ПОДПИСЫВАЕМСЯ НА ЗАКРЫТИЕ ДО подключения ← ВАЖНО
              unsubscribeClose = wsClient.onClose((event) => {
                console.log('WebSocket closed with code:', event.code, 'reason:', event.reason);
                
                if (event.code === 1008) {
                    console.log('Access denied by server, redirecting...');
                    setError('Connection denied: ' + event.reason);
                    showNotification({
                        type: 'error',
                        message: `Access denied: ${event.reason}`,
                        position: 'bottom-right'
                    });
                    navigate('/active-games');
                }
            });

            await wsClient.connect(`${API_WS_URL}v1/ws/game/${roomId}`);

            setIsConnected(true);

          unsubscribe = wsClient.onMessage((data: WSMessage) => {
              console.log('Received WS message:', data);
      
              if (!data) return;

              switch (data.type) {
                  case 'initial_state':
                      setPlayers(data.players || []);
                      setRoomInfo(data.room_info || null);
                      setBalanceBag({ amount: data.balance || 0 });
                      break;
                    
                  case 'balance':
                      setBalanceBag({ amount: data.amount || 0 });
                      break;
                    
                  case 'player_joined':
                      if (data.player) {
                          setPlayers(prev => {
                            const newPlayers = [...prev, data.player!];
                            if (roomInfo && newPlayers.length === roomInfo.max_players) {
                              wsClient.send('start_ready_timer', { type: 'start_ready_timer' });
                            }
                            return newPlayers;
                        });
                      }
                      break;
                  
                  case 'player_ready':
                    if (data.user_id) {
                        setPlayers(prev => prev.map(p => 
                          p.id === data.user_id ? { ...p, ready: true } : p
                        ));
                      }
                      break;
                  
                  case 'player_unready':
                      if (data.user_id) {
                          setPlayers(prev => prev.map(p => 
                              p.id === data.user_id ? { ...p, ready: false } : p
                          ));
                      }
                      break;
                  
                  case 'player_left':
                      if (data.user_id) {
                          setPlayers(prev => prev.filter(p => p.id !== data.user_id));
                          setTimer(null);
                      }
                      break;
                  
                  case 'ready_timer_started':
                      setTimer({ endsAt: data.ends_at!, duration: data.duration! });
                      break;

                  case 'ready_timer_cancelled':
                      setTimer(null);
                      break;
                  
                  case 'game_started':
                      setRouletteData({
                          sequence: data.sequence!,
                          winner_index: data.winner_index!,
                          speed: data.speed!,
                          winner_id: data.winner_id!,
                          winner_spin_ratio: data.winner_spin_ratio!,
                      });
                      setShowRoulette(true);
                      break;
                  
                  case 'game_result':
                      break;
                  
                  case 'kicked_for_not_ready':
                      wsClient.disconnect();
                      setIsConnected(false);
                      setError('You were kicked for not marking ready in time');
                      navigate('/active-games');
                      break;

                  case 'error':
                      setError(data.message || 'Unknown error');
                      showNotification(
                          {
                              type: 'error',
                              message: `Error fetching users: ${data.message || 'Unknown error'}`,
                              position: 'bottom-right'
                          }
                      )
                      break;
            }
          });

        } 
        catch (err) {
            console.error('Connection error:', err);
            setError(err instanceof Error ? err.message : 'Connection error');
            showNotification(
                {
                    type: 'error',
                    message: `Connection error: ${error}`,
                    position: 'bottom-right'
                }
            )
            setIsConnected(false);
        }
      };

      connectToRoom();

      return () => {
          console.log('RoomPage unmounting');
          if (unsubscribe) unsubscribe();
          if (unsubscribeClose) unsubscribeClose();
              wsClient.disconnect();
              setIsConnected(false);
      };
  }, [roomId, navigate]);

  const handleReady = () => {
      console.log('Sending ready command');
      if (isConnected) {
          wsClient.send('player_ready', { type: 'player_ready' });
      } else {
          setError('Not connected to server');
          showNotification(
            {
                type: 'error',
                message: `Not connected to server`,
                position: 'bottom-right'
            }
        )
      }
  };

  const handleLeave = () => {
      if (timer && players.find(p => p.is_you)?.ready) {
          return;
      }
      console.log('Sending leave command');
      wsClient.send('player_leave', { type: 'player_leave' });
      navigate('/');
  };

  const currentPlayer = players.find(p => p?.is_you);
  const otherPlayers = players.filter(p => !p?.is_you);
  const emptySlots = roomInfo ? Math.max(0, roomInfo.max_players - players.length) : 0;

  const handleAnimationComplete = () => {
      setShowRoulette(false);
      setRouletteData(null);
  };

  if (error) {
      return (
          <ErrorBox
              errorMessage={error}
              buttonText="Return to Home"
          />
      );
  }

  const getReadyButtonText = () => {
      if (currentPlayer?.ready) return 'Waiting for others...';
      if (timer) {
          if (timeLeft !== null && timeLeft <= 0) return 'Time expired';
          return 'Mark Ready';
      }
      return 'Mark Ready';
  };

  return (
    <>
      <PageContainer>
        <Header>
          <LeaveButton 
            onClick={handleLeave}
            disabled={!!(timer && currentPlayer?.ready) || showRoulette}
          >
            <LogOut size={18} />
            {timer && currentPlayer?.ready ? 'Locked (ready)' : 'Leave Room'}
          </LeaveButton>

          <ConnectionStatus $connected={isConnected}>
              {isConnected ? <Wifi size={18} /> : <WifiOff size={18} />}
              {isConnected ? 'Connected' : 'Connecting...'}
          </ConnectionStatus>

          <BetAmount>
            <DollarSign size={20} />
            Bet: {roomInfo?.bet_amount} ₽
          </BetAmount>
        </Header>

        <RoomTitle>Room: {roomInfo?.room_name}</RoomTitle>

        <PlayersContainer>
          {otherPlayers.map((player) => (
            <PlayerBox 
              key={player.id}
              $hasTimer={!!timer}
              $isReady={player.ready}
            >
              <PlayerAvatar 
                src={player.avatar_s3_url || noUser} 
                alt="User"
                $hasTimer={!!timer}
                $isReady={player.ready}
              />
              <PlayerName>{player.name}</PlayerName>
              <PlayerStatus $isReady={player.ready}>
                {player.ready ? 'Ready ✓' : 'Waiting'}
              </PlayerStatus>
            </PlayerBox>
          ))}

          {roomInfo && Array(emptySlots).fill(null).map((_, index) => (
            <EmptySlot key={`empty-${index}`}>
              <Users size={32} />
              <div>Empty Slot</div>
            </EmptySlot>
          ))}
        </PlayersContainer>

        {/* <GameArea> */}
          {showRoulette && rouletteData ? (
            <Roulette
              sequence={rouletteData.sequence}
              winnerIndex={rouletteData.winner_index}
              speed={rouletteData.speed}
              showRoulette={showRoulette}
              winnerSpinRatio={rouletteData.winner_spin_ratio}
              onAnimationComplete={handleAnimationComplete}
            />
          ) : (
            <RouletteOff />
          )}
        {/* </GameArea> */}

        <Footer>
          <ReadyButton
            onClick={handleReady}
            disabled={
              !isConnected || 
              !currentPlayer || 
              currentPlayer.ready || 
              (timer !== null && timeLeft !== null && timeLeft <= 0) ||
              roomInfo?.max_players !== players.length
            }
          >
            <Crown size={18} />
            {getReadyButtonText()}
          </ReadyButton>

          {currentPlayer && (
            <PlayerBox $isCurrent $hasTimer={!!timer} $isReady={currentPlayer.ready}>
              <PlayerAvatar 
                src={currentPlayer.avatar_s3_url || noUser} 
                alt="You"
                $hasTimer={!!timer}
                $isReady={currentPlayer.ready}
              />
              <PlayerName>You</PlayerName>
              <PlayerStatus $isReady={currentPlayer.ready}>
                {currentPlayer.ready ? 'Ready ✓' : 'Waiting'}
              </PlayerStatus>
            </PlayerBox>
          )}

          <InfoPanel>
            <Balance>
              <DollarSign size={18} />
              Balance: {balanceBag?.amount || 0}
            </Balance>
            {timeLeft !== null && timeLeft !== undefined && (
              <Timer $critical={timeLeft < 10}>
                <Clock size={16} />
                Time: {Math.ceil(timeLeft)}s
              </Timer>
            )}
          </InfoPanel>
        </Footer>
      </PageContainer>
      <ThemeSwitcher />
    </>
  );
}