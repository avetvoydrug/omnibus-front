import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import { wsClient } from '../ts/WsClient';

import '../components/main.css'
import '../components/Room/room.css'
import '../components/Room/player.css'

import ErrorBox from '../components/error';
import Roulette from '../components/Room/Roulette';
import RouletteOff from '../components/Room/RouletteOff';

import type { Player, RoomInfo, RoulettePlayerBox, 
    RouletteData, BalanceBag, WSMessage } from '../components/Room/RoomTypes';

import noUser from '../assets/noUser.png'
const API_WS_URL = import.meta.env.VITE_API_WS_URL;

export default function Room() {
    const { roomId } = useParams<{ roomId: string }>();
    const navigate = useNavigate();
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
    
        const connectToRoom = async () => {
            try {
                if (!roomId) {
                    throw new Error('Room ID is missing');
                }
    
                await wsClient.connect(`${API_WS_URL}v1/ws/game/${roomId}`);
                setIsConnected(true);
                
                unsubscribe = wsClient.onMessage((data: WSMessage) => {
                    console.log('Received WS message:', data);
              
                    if (!data) return;
    
                    switch (data.type) {
                        case 'initial_state':
                            setPlayers(data.players || []);
                            setRoomInfo(data.room_info || null);
                            setBalanceBag({amount: data.balance});

                        break;
                        
                        case 'balance':
                            setBalanceBag({amount: data.amount})
                        break;
                        
                        case 'player_joined':
                            if (data.player) {
                                setPlayers(prev => {
                                const newPlayers = [...prev, data.player];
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
                            setTimer({ endsAt: data.ends_at, duration: data.duration });
                            break;
            
                        case 'ready_timer_cancelled':
                            setTimer(null);
                            break;
                        
                        case 'game_started':
                            setRouletteData({
                                sequence: data.sequence,
                                winner_index: data.winner_index,
                                speed: data.speed,
                                winner_id: data.winner_id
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
                            break;
                        }
                    });
            
            } 
            catch (err) {
                console.error('Connection error:', err);
                setError(err instanceof Error ? err.message : 'Connection error');
                setIsConnected(false);
            }
        };
    
        connectToRoom();
    
        return () => {
            console.log('RoomPage unmounting');
            if (unsubscribe) unsubscribe();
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
        // Опционально: сбросить rouletteData в null, если нужно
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

    return (
        <>
        <div className="container-room">
            <div className='header-room'>
                <button 
                    onClick={handleLeave}
                    className="leave-button"
                    disabled={currentPlayer?.ready || showRoulette}>
                    {timer && currentPlayer?.ready ? 'Locked (ready)' : 'Leave Room'}
                </button>
                <div className="connection-status">
                    <div className='header-title'>Room</div>
                    {isConnected ? (
                    <span className="connected">Connected</span>
                    ) : (
                    <span className="connecting">Connecting...</span>
                    )}
                </div>
                <div>Bet: {roomInfo?.bet_amount} ₽</div>
            </div>

            <div className='players-container'>
                {otherPlayers.map((player) => {
                
                    return (
                            <div key={player.id} className='player-box'>
                                {timer && (
                                    <img src={noUser} alt='User' className={`player-avatar-timer ${player.ready ? 'ready' : ''}`}></img>
                                )}
                                {!timer && player.ready && (
                                    <img src={noUser} alt='User' className={`player-avatar ${player.ready ? 'ready' : ''}`}></img>
                                )}
                                <div className='player-name'>{player.name.toString()}</div>
                                <div className="player-status">
                                    {player.ready ? 'Ready ✓' : 'Waiting'}
                                </div>
                            </div>
                        );
                    })}

                {roomInfo && Array(emptySlots).fill(null).map((_, index) => {

                
                    return (
                        <div 
                            key={`empty-${index}`}
                            className="player-box">
                            <div className="player-avatar">+</div>
                            <div className="player-status">Empty</div>
                        </div>
                    );
                    })}
            </div>
            
            {showRoulette && rouletteData && (
                <Roulette
                    sequence={rouletteData.sequence}
                    winnerIndex={rouletteData.winner_index}
                    speed={rouletteData.speed}
                    showRoulette={showRoulette}
                    onAnimationComplete={handleAnimationComplete}
                />
            )}
            {!showRoulette && (
                <RouletteOff/>
            )}

            <div className='room-footer'>
                <button 
                    onClick={handleReady}
                    disabled={
                        !isConnected || 
                        !currentPlayer || 
                        currentPlayer.ready || 
                        (timer !== null && timeLeft !== null && timeLeft <= 0) ||
                        roomInfo?.max_players !== players.length
                    }
                    className="ready-btn"
                >
                {currentPlayer?.ready 
                    ? 'Waiting for others...' 
                    : timer 
                    ? (timeLeft !== null && timeLeft <= 0) 
                        ? 'Time expired' 
                        : 'Mark Ready' 
                    : 'Mark Ready'}
                </button>
                {currentPlayer && (
                    <div className='player-box'>
                    {timer && (
                        <img src={noUser} alt='User' className={`player-avatar-timer ${currentPlayer.ready ? 'ready' : ''}`}></img>
                    )}
                    {!timer && (
                        <img src={noUser} alt='User' className={`player-avatar ${currentPlayer.ready ? 'ready' : ''}`}></img>
                    )}
                    <div className='player-name'>{currentPlayer.name.toString()}</div>
                    <div className="player-status">
                        {currentPlayer.ready ? 'Ready ✓' : 'Waiting'}
                    </div>
                </div>
                )}
                <div>
                    <p>Balance: {balanceBag?.amount}</p>
                    {timeLeft !== null && timeLeft !== undefined && (
                    <p>Time left: {Math.ceil(timeLeft)}s</p>
                    )}
                </div>
            </div>
        </div>
        </>
    )
}