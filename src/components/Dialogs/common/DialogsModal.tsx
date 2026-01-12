// components/common/Modal/Modal.tsx
import React, { useRef } from 'react';
import styled, { keyframes } from 'styled-components';
import { X } from 'lucide-react';
import { useEscapeKey } from '../../../helpers/func/useEscapeKey';

// Анимации
const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const slideIn = keyframes`
  from { 
    opacity: 0;
    transform: translateY(-20px) scale(0.95);
  }
  to { 
    opacity: 1;
    transform: translateY(0) scale(1);
  }
`;

// Стилизованные компоненты
export const Overlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: ${fadeIn} 0.3s ease-out;
  padding: 20px;
`;

export const Dialog = styled.div`
  background: ${props => props.theme.colors.card};
  backdrop-filter: blur(20px);
  border-radius: 20px;
  border: 1px solid ${props => props.theme.colors.primary}40;
  padding: 30px;
  width: 100%;
  max-width: 500px;
  position: relative;
  animation: ${slideIn} 0.3s ease-out;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
`;

export const CloseButton = styled.button`
  position: absolute;
  top: 20px;
  right: 20px;
  background: none;
  border: none;
  color: ${props => props.theme.colors.text}80;
  cursor: pointer;
  padding: 8px;
  border-radius: 8px;
  transition: all 0.3s ease;

  &:hover {
    color: ${props => props.theme.colors.primary};
    background: ${props => props.theme.colors.primary}20;
  }
`;

export const Title = styled.h2`
  color: ${props => props.theme.colors.primary};
  margin: 0 0 20px 0;
  text-align: center;
  font-size: 1.8rem;
  text-shadow: 0 0 10px ${props => props.theme.colors.primary}50;
`;

export const Description = styled.p`
  color: ${props => props.theme.colors.text}90;
  margin: 0 0 20px 0;
  text-align: center;
  line-height: 1.5;
`;

export const InputGroup = styled.div`
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
`;

export const Input = styled.input`
  flex: 1;
  padding: 15px;
  background: rgba(0, 0, 0, 0.3);
  border: 2px solid ${props => props.theme.colors.primary}40;
  border-radius: 12px;
  color: ${props => props.theme.colors.text};
  font-size: 1rem;
  transition: all 0.3s ease;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
    box-shadow: 0 0 0 3px ${props => props.theme.colors.primary}30;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

export const SubmitButton = styled.button<{ $loading: boolean }>`
  background: ${props => props.$loading 
    ? 'linear-gradient(135deg, #666, #444)' 
    : `linear-gradient(135deg, ${props.theme.colors.primary}, ${props.theme.colors.secondary})`
  };
  border: none;
  border-radius: 12px;
  color: ${props => props.$loading ? '#999' : '#000'};
  padding: 15px 25px;
  font-weight: bold;
  cursor: ${props => props.$loading ? 'not-allowed' : 'pointer'};
  transition: all 0.3s ease;
  min-width: 120px;

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px ${props => props.theme.colors.primary}40;
  }
`;

export const StatusMessage = styled.div<{ $success: boolean | null }>`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 15px;
  border-radius: 12px;
  margin-bottom: 20px;
  background: ${props => 
    props.$success === true 
      ? `linear-gradient(135deg, ${props.theme.colors.secondary}20, ${props.theme.colors.primary}20)` 
      : props.$success === false 
      ? 'linear-gradient(135deg, #ff6b6b20, #ff450020)' 
      : 'transparent'
  };
  border: 1px solid ${props => 
    props.$success === true 
      ? props.theme.colors.secondary 
      : props.$success === false 
      ? '#ff6b6b' 
      : 'transparent'
  };
  color: ${props => 
    props.$success === true 
      ? props.theme.colors.secondary 
      : props.$success === false 
      ? '#ff6b6b' 
      : 'transparent'
  };
  font-weight: 600;
`;

// Пропсы для базового модального окна
interface ModalProps {
  onClose: () => void;
  children: React.ReactNode;
  width?: string;
}

// Базовый компонент модального окна
export const Modal: React.FC<ModalProps> = ({ onClose, children, width = '500px' }) => {
  const dialogRef = useRef<HTMLDivElement>(null);

  // Используем stopPropagation чтобы клик внутри диалога не закрывал его
  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  useEscapeKey(onClose);

  return (
    <Overlay onClick={handleOverlayClick}>
      <Dialog 
        ref={dialogRef}
        style={{ maxWidth: width }}
        onClick={(e) => e.stopPropagation()} // Предотвращаем всплытие клика
      >
        <CloseButton onClick={onClose}>
          <X size={20} />
        </CloseButton>
        {children}
      </Dialog>
    </Overlay>
  );
};