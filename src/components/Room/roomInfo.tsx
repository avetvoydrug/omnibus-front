import React from 'react';
import './room.css'


interface RoomInfoProps {
  betAmount: number;
  balanceAmount?: number;
  timeLeft?: number | null;
}

export const RoomInfoBox: React.FC<RoomInfoProps> = ({
  betAmount,
  balanceAmount,
  timeLeft
}) => {
  return (
    <div className="room-info">
      <div>Bet: {betAmount} ₽</div>
      <div>Ur balance: {balanceAmount}</div>
      {timeLeft !== null && timeLeft !== undefined && (
        <div>Time left: {Math.ceil(timeLeft)}s</div>
      )}
    </div>
  );
};