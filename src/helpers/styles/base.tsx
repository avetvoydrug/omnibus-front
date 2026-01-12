import styled, { keyframes } from "styled-components";
import { useTheme } from "../../components/contexts/ThemeContext";

import type { themeIconVariant } from "../../types/constants";

export const BackGroundColor = '123'

export const secondButtonColor = '#c3c3c3'

export const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
`;

export const float = keyframes`
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-5px); }
`;

export const PageContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  min-height: 100vh;
  background: ${props => props.theme.colors.background};
  padding: 20px;
  gap: 16px;
  animation: ${fadeIn} 0.8s ease-out;
  position: relative;
  overflow: hidden;
`;

export const Title = styled.h1`
  color: ${props => props.theme.colors.primary};
  font-size: 2.5rem;
  font-weight: bold;
  margin: 0 0 20px 0;
  text-align: center;
  text-shadow: 0 0 15px ${props => props.theme.colors.primary}50;
`;


export const ThemeIcon = styled.div`
  position: absolute;
  color: ${props => props.theme.colors.primary};
  opacity: 0.4;
  
  &:nth-child(1) {
    top: 15px;
    left: 15px;
    animation: ${float} 4s ease-in-out infinite 2s;
  }
  
  &:nth-child(2) {
    bottom: 15px;
    right: 15px;
    animation: ${float} 4s ease-in-out infinite 2s;
  }
`;

// Компонент иконки в зависимости от темы
export const ThemeSpecificIcon: React.FC<{variant: themeIconVariant}> = (props) => {
    const { theme } = useTheme();
    
    const icons = {
      primary: theme.icons.primary,
      secondary: theme.icons.secondary,
    };
    const IconComponent = icons[props.variant]

  
  return (
    <>
      <ThemeIcon>
          <IconComponent size={28}/>
      </ThemeIcon>
      <ThemeIcon>
          <IconComponent size={28}/>
      </ThemeIcon>
    </>
  );
};