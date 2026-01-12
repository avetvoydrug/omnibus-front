// components/ThemeSwitcher/ThemeSwitcher.tsx
import React from 'react';
import styled, { keyframes } from 'styled-components';
import { useTheme } from '../contexts/ThemeContext';
import { Palette, ChevronLeft, ChevronRight } from 'lucide-react';

const slideIn = keyframes`
  from { transform: translateX(100%); opacity: 0; }
  to { transform: translateX(0); opacity: 1; }
`;

const ThemeSwitcherContainer = styled.div<{ $isOpen: boolean }>`
  position: fixed;
  top: 50%;
  right: ${props => props.$isOpen ? '0' : '-300px'};
  transform: translateY(-50%);
  background: ${props => props.theme.colors.card};
  backdrop-filter: blur(20px);
  border-radius: 20px 0 0 20px;
  padding: 20px;
  border: 1px solid ${props => props.theme.colors.primary}40;
  border-right: none;
  box-shadow: -5px 5px 30px rgba(0, 0, 0, 0.5);
  z-index: 1000;
  transition: right 0.3s ease;
  animation: ${slideIn} 0.3s ease;
`;

const ToggleButton = styled.button`
  position: absolute;
  left: -50px;
  top: 50%;
  transform: translateY(-50%);
  background: ${props => props.theme.colors.primary};
  border: none;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #000;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-50%) scale(1.1);
  }
`;

const ThemeGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
  width: 250px;
`;

const ThemeCard = styled.button<{ $isActive: boolean; $gradient: string[] }>`
  background: linear-gradient(135deg, ${props => props.$gradient[0]}, ${props => props.$gradient[1]});
  border: 2px solid ${props => props.$isActive ? props.theme.colors.accent : 'transparent'};
  border-radius: 12px;
  padding: 15px 10px;
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.3);
  }

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.4);
  }

  span {
    position: relative;
    z-index: 1;
    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
  }
`;

const Title = styled.h3`
  color: ${props => props.theme.colors.text};
  margin: 0 0 15px 0;
  text-align: center;
  font-size: 1.2rem;
`;

export const ThemeSwitcher: React.FC = () => {
  const { themeType, setTheme, availableThemes } = useTheme();
  const [isOpen, setIsOpen] = React.useState(false);

  const themeConfigs = {
    cyber: { name: 'Cyber Noir', gradient: ['#00f5ff', '#ff00ff', '#0099ff'] },
    volcano: { name: 'Volcanic', gradient: ['#ff6b6b', '#f5d062', '#ff4500'] },
    forest: { name: 'Deep Forest', gradient: ['#4ecdc4', '#9dff00', '#2d5a3c'] },
    ocean: { name: 'Ocean Abyss', gradient: ['#00f5ff', '#4ecdc4', '#004e92'] },
    light: {name: 'Light', gradient: ['#2563eb', '#059669', '#ea580c']},
    night: {name: 'Night', gradient: ['#8b5cf6', '#3b82f6', '#06b6d4']}
  };

  return (
    <>
      <ThemeSwitcherContainer $isOpen={isOpen}>
        <ToggleButton onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <ChevronRight size={24} /> : <Palette size={24} />}
        </ToggleButton>
        
        <Title>Choose Theme</Title>
        <ThemeGrid>
          {availableThemes.map(type => (
            <ThemeCard
              key={type}
              $isActive={themeType === type}
              $gradient={themeConfigs[type].gradient}
              onClick={() => setTheme(type)}
            >
              <span>{themeConfigs[type].name}</span>
            </ThemeCard>
          ))}
        </ThemeGrid>
      </ThemeSwitcherContainer>
    </>
  );
};