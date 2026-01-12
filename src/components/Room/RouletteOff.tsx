// components/Room/RouletteOff.tsx
import React from 'react';
import styled, { keyframes } from 'styled-components';
import { HelpCircle, ZapOff } from 'lucide-react';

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

const subtlePulse = keyframes`
    0%, 100% { 
        opacity: 0.7;
        transform: scale(1);
    }
    50% { 
        opacity: 1;
        transform: scale(1.05);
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
    border: 2px solid ${props => props.theme.colors.primary}20;
    margin: 20px 0;
    animation: ${slideIn} 0.6s ease-out;
`;

const RouletteArrow = styled.div`
    position: absolute;
    top: 10px;
    left: 50%;
    transform: translateX(-50%);
    color: ${props => props.theme.colors.primary}60;
    font-size: 2rem;
    z-index: 10;
    animation: ${slideIn} 0.8s ease-out;
`;

const RouletteTrack = styled.div`
    display: flex;
    align-items: center;
    gap: 15px;
    padding: 0 20px;
`;

const RouletteItem = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-width: 140px;
    height: 120px;
    background: linear-gradient(135deg, 
        ${props => props.theme.colors.card}, 
        rgba(0, 0, 0, 0.2)
    );
    border: 2px solid ${props => props.theme.colors.primary}20;
    border-radius: 16px;
    color: ${props => props.theme.colors.text}60;
    font-weight: 600;
    font-size: 2rem;
    transition: all 0.3s ease;
    animation: ${subtlePulse} 3s ease-in-out infinite;

    &:hover {
        border-color: ${props => props.theme.colors.primary}40;
        color: ${props => props.theme.colors.primary};
    }
`;

const StatusMessage = styled.div`
    position: absolute;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 8px;
    color: ${props => props.theme.colors.text}60;
    font-size: 0.9rem;
    font-weight: 600;
    text-align: center;
`;

const QuestionIcon = styled(HelpCircle)`
    color: ${props => props.theme.colors.primary}60;
`;

const RouletteOff: React.FC = () => {
  
  const mysteryItems = Array(4).fill(null);

  return (
    <RouletteContainer>
      <RouletteArrow>▼</RouletteArrow>
      
      <RouletteTrack>
        {mysteryItems.map((_, index) => (
          <RouletteItem key={index}>
            <QuestionIcon size={32} />
          </RouletteItem>
        ))}
      </RouletteTrack>

      <StatusMessage>
        <ZapOff size={16} />
        Waiting for game to start...
      </StatusMessage>
    </RouletteContainer>
  );
};

export default RouletteOff;