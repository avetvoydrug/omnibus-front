import React, { useState, useEffect, useRef } from 'react';
import type { RoulettePlayerBox } from './RoomTypes';
import './roulette.css';

interface RouletteProps {
    sequence: RoulettePlayerBox[];
    winnerIndex: number;
    speed: number;
    showRoulette: boolean;
    onAnimationComplete: () => void;
}


const Roulette: React.FC<RouletteProps> = ({
  sequence,
  winnerIndex,
  showRoulette,
  onAnimationComplete
}) => {
  const [offset, setOffset] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const itemWidth = 150;
  const itemMargin = 10;

  useEffect(() => {
    if (showRoulette && !isAnimating) {
      startAnimation();
    }
  }, [showRoulette]);

  const startAnimation = () => {
    setIsAnimating(true);
    setHighlightedIndex(null);
    
    // Начальная позиция (справа за экраном)
    const initialOffset = containerRef.current?.offsetWidth || 0;
    setOffset(initialOffset);
    
    // Форсируем ререндер для применения начальной позиции
    requestAnimationFrame(() => {
      // Конечная позиция (остановка на победителе)
      const targetOffset = -((itemWidth + itemMargin) * winnerIndex);
      setOffset(targetOffset);
      
      // Таймер для подсветки победителя (в середине анимации)
      setTimeout(() => {
        setHighlightedIndex(winnerIndex);
      }, 8000); // Подсветка через 4 секунды
      
      // Завершение анимации
      setTimeout(() => {
        setIsAnimating(false);
        onAnimationComplete?.();
      }, 9000); // Общая длительность 8 секунд
    });
  };

  return (
    <div className="roulette-container" ref={containerRef}>
      <div className="roulette-arrow">▼</div>
      <div
        className="roulette-track"
        style={{
          transform: `translateX(${offset}px)`,
          transition: isAnimating 
            ? 'transform 8s cubic-bezier(0.2, 0.8, 0.3, 1)' // Кривая разгона
            : 'none'
        }}
      >
        {sequence.map((player, index) => (
          <div
            key={`${player.id}-${index}`}
            className={`roulette-item ${highlightedIndex === index ? 'highlighted' : ''}`}
            style={{ width: itemWidth, marginRight: itemMargin }}
          >
            {player.name}
          </div>
        ))}
      </div>
    </div>
  );
};
export default Roulette;