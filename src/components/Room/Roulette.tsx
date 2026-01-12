// components/Room/Roulette.tsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import styled, { keyframes, css } from 'styled-components';
import { Crown, Sparkles } from 'lucide-react';
import type { RoulettePlayerBox } from './RoomTypes';

// Анимации
const slideIn = keyframes`
    from { 
      opacity: 0;
      transform: translateY(-20px);
    }
    to { 
      opacity: 1;
      transform: translateY(0);
    }
`;

const winnerGlow = keyframes`
    0%, 100% { 
        box-shadow: 
            0 0 20px ${props => props.theme.colors.secondary}80,
            0 0 40px ${props => props.theme.colors.secondary}40;
        transform: scale(1);
    }
    50% { 
        box-shadow: 
            0 0 30px ${props => props.theme.colors.secondary},
            0 0 60px ${props => props.theme.colors.secondary}60;
        transform: scale(1.05);
    }
`;

const sparkle = keyframes`
    0%, 100% { 
        opacity: 0;
        transform: scale(0) rotate(0deg);
    }
    50% { 
        opacity: 1;
        transform: scale(1) rotate(180deg);
    }
`;

// Стилизованные компоненты
const RouletteContainer = styled.div`
    position: relative;
    width: 100%;
    height: 200px;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    background: ${props => props.theme.colors.card};
    border-radius: 20px;
    border: 2px solid ${props => props.theme.colors.primary}40;
    margin: 20px 0;
    animation: ${slideIn} 0.6s ease-out;
`;

const RouletteArrow = styled.div`
    position: absolute;
    top: 10px;
    left: 50%;
    transform: translateX(-50%);
    color: ${props => props.theme.colors.primary};
    font-size: 2rem;
    text-shadow: 0 0 10px ${props => props.theme.colors.primary};
    z-index: 10;
    animation: ${slideIn} 0.8s ease-out;
`;

const RouletteTrack = styled.div<{ $isAnimating: boolean; $offset: number }>`
    display: flex;
    align-items: center;
    position: absolute;
    left: 50%;
    transform: ${props => `translateX(${props.$offset}px)`};
    transition: ${props => props.$isAnimating 
      ? 'transform 8s cubic-bezier(0.2, 0.8, 0.3, 1)' 
      : 'none'
    };
    gap: 15px;
    padding: 0 20px;
`;

const RouletteItem = styled.div<{ $isWinner?: boolean, $backgroundImage: string }>`
    display: flex;
    flex-shrink: 0;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-width: 140px;
    height: 120px;
    background: ${props => props.$isWinner 
        ? `linear-gradient(135deg, ${props.theme.colors.secondary}20, ${props.theme.colors.primary}20)` 
        : `linear-gradient(135deg, ${props.theme.colors.card}, rgba(0, 0, 0, 0.3))`
    };
    background-size: cover; /* или contain в зависимости от нужного эффекта */
    background-position: center;
    background-repeat: no-repeat;
  
    background-image: ${props => props.$backgroundImage 
        ? `url(${props.$backgroundImage})` 
        : 'none'
    };
    border: 2px solid ${props => props.$isWinner 
        ? props.theme.colors.secondary 
        : props.theme.colors.primary}40;
    border-radius: 16px;
    color: ${props => props.theme.colors.text};
    font-weight: 600;
    font-size: 0.9rem;
    text-align: center;
    padding: 15px;
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;

    ${props => props.$isWinner && css`
        animation: ${winnerGlow} 1s ease-in-out infinite;
    `}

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

    &:hover::before {
        left: 100%;
    }
`;

const WinnerBadge = styled.div`
    position: absolute;
    top: -8px;
    right: -8px;
    background: ${props => props.theme.colors.secondary};
    color: #000;
    border-radius: 50%;
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    animation: ${slideIn} 0.5s ease-out;
`;

const PlayerName = styled.div`
    font-weight: bold;
    color: ${props => props.theme.colors.primary};
    margin-bottom: 8px;
    text-shadow: 0 0 8px ${props => props.theme.colors.primary}30;
`;

const PlayerId = styled.div`
    font-size: 0.7rem;
    color: ${props => props.theme.colors.text}80;
    opacity: 0.8;
`;

const SparkleContainer = styled.div`
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    pointer-events: none;
`;

const Sparkle = styled(Sparkles)<{ delay: number }>`
    position: absolute;
    color: ${props => props.theme.colors.secondary};
    animation: ${sparkle} 2s ease-in-out infinite;
    animation-delay: ${props => props.delay}s;
    
    &:nth-child(1) {
      top: 10%;
      left: 20%;
      font-size: 12px;
    }
    
    &:nth-child(2) {
      top: 20%;
      right: 30%;
      font-size: 16px;
    }
    
    &:nth-child(3) {
      bottom: 30%;
      left: 40%;
      font-size: 14px;
    }
    
    &:nth-child(4) {
      bottom: 10%;
      right: 20%;
      font-size: 10px;
    }
`;

const StatusMessage = styled.div`
    position: absolute;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    color: ${props => props.theme.colors.primary};
    font-size: 0.9rem;
    font-weight: 600;
    text-align: center;
    text-shadow: 0 0 10px ${props => props.theme.colors.primary}50;
`;

interface RouletteProps {
    sequence: RoulettePlayerBox[];
    winnerIndex: number;
    winnerSpinRatio: number;
    speed: number;
    showRoulette: boolean;
    onAnimationComplete: () => void;
}

const Roulette: React.FC<RouletteProps> = ({
  sequence,
  winnerIndex,
  showRoulette,
  winnerSpinRatio,
  onAnimationComplete
}) => {
    const [offset, setOffset] = useState(0);
    const [isAnimating, setIsAnimating] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState<number | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

    const getElementSizes = useCallback(() => {
        if (!containerRef.current || !trackRef.current || itemRefs.current.length === 0) {
            return null;
        }
  
        const containerRect = containerRef.current.getBoundingClientRect();
        const containerWidth = containerRect.width;
      
        // Получаем размеры первого элемента (предполагаем, что все элементы одинаковые)
        const firstItem = itemRefs.current[0];
        if (!firstItem) return null;
      
        const itemRect = firstItem.getBoundingClientRect();
        const itemWidth = itemRect.width;
      
        // Получаем gap из computed style
        const trackStyle = window.getComputedStyle(trackRef.current);
        const itemGap = parseFloat(trackStyle.gap) || 0;
        
        const itemTotalWidth = itemWidth + itemGap;
  
        return {
            containerWidth,
            itemWidth,
            itemGap,
            itemTotalWidth,
            trackWidth: sequence.length * itemTotalWidth
        };
      }, [sequence.length]);

  useEffect(() => {
    if (showRoulette && !isAnimating) {
      startAnimation();
    }
  }, [showRoulette]);

  const startAnimation = () => {
      const sizes = getElementSizes();
      if (!sizes) {
          console.error('Cannot get element sizes');
          return;
      }

      const { containerWidth, itemWidth, itemTotalWidth } = sizes;

      setIsAnimating(true);
      setHighlightedIndex(null);

      const initialOffset = containerWidth;
      setOffset(initialOffset);
      
      requestAnimationFrame(() => {
          // const targetOffset = (containerWidth / 2) - (winnerIndex * itemTotalWidth) - (itemWidth / 2);
          const targetOffset = - (winnerIndex * itemTotalWidth) - (itemWidth / winnerSpinRatio);

          console.log(`Animation start:
            - Container width: ${containerWidth}
            - Item width: ${itemWidth}
            - Item total width: ${itemTotalWidth}
            - Initial offset: ${initialOffset}
            - Target offset: ${targetOffset}
            - Winner index: ${winnerIndex}`
          );


          setOffset(targetOffset);
        
          setTimeout(() => {
              setHighlightedIndex(winnerIndex);
          }, 8000);
        
          setTimeout(() => {
              setIsAnimating(false);
              onAnimationComplete?.();
          }, 12000);
        });
    };

    useEffect(() => {
        itemRefs.current = itemRefs.current.slice(0, sequence.length);
    }, [sequence]);

  return (
    <RouletteContainer ref={containerRef}>
      <RouletteArrow>▼</RouletteArrow>
      
      <RouletteTrack $isAnimating={isAnimating} $offset={offset} ref={trackRef}>
        {sequence.map((player, index) => (
          <RouletteItem 
            key={`${player.id}-${index}`}
            $isWinner={highlightedIndex === index}
            $backgroundImage={player.avatar_s3_url}
            ref={el => itemRefs.current[index] = el}
          >
            {highlightedIndex === index && (
              <>
                <WinnerBadge>
                  <Crown size={12} />
                </WinnerBadge>
                <SparkleContainer>
                  <Sparkle size={16} delay={0} />
                  <Sparkle size={20} delay={0.5} />
                  <Sparkle size={14} delay={1} />
                  <Sparkle size={12} delay={1.5} />
                </SparkleContainer>
              </>
            )}
            
            <PlayerName>
              {player.name}
            </PlayerName>
            
            <PlayerId>
              #{player.id.slice(-4)}
            </PlayerId>
          </RouletteItem>
        ))}
      </RouletteTrack>

      {isAnimating && (
        <StatusMessage>
          {highlightedIndex !== null ? 'Winner!' : 'Spinning...'}
        </StatusMessage>
      )}
    </RouletteContainer>
  );
};

export default Roulette;