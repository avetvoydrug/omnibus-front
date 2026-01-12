import { useEffect } from 'react';

import styled, {keyframes} from "styled-components";
import { CircleX } from "lucide-react";

const backdropBlur = keyframes`
  from { backdrop-filter: blur(0px) grayscale(0%); }
  to { backdrop-filter: blur(0px) grayscale(50%); }
`;

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;


const Overlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  
  /* Анимация затемнения */
  animation: ${fadeIn} 0.3s ease-out;
  
  /* Анимация размытия и черно-белого эффекта */
  &::before {
    content: '';
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    animation: ${backdropBlur} 0.3s ease-out forwards;
    z-index: -1;
  }
`;

const ModalContainer = styled.div<{ width?: string; maxWidth?: string }>`
  background: white;
  border-radius: 12px;
  padding: 24px;
  max-width: ${props => props.maxWidth || '500px'};
  width: ${props => props.width || '90%'};
  max-height: 90vh;
  overflow-y: auto;
  position: relative;
  animation: slideIn 0.2s ease-out;

  @keyframes slideIn {
    from { 
      opacity: 0;
      transform: translateY(-20px) scale(0.95);
    }
    to { 
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }
`;

const Title = styled.h2`
  margin: 0 0 20px 0;
  padding-right: 40px;
`;

const CloseButton = styled.button`
    position: absolute;
    top: 12px;
    right: 12px;
    background: none;
    border: none;
    border-radius: 50%;
    font-size: 24px;
    cursor: pointer;
    padding: 0;
    width: 30px;
    height: 30px;
    display: flex;
    align-items: center;
    justify-content: center;

    &:hover {
        background-color: red;
    }
`;

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    children: React.ReactNode;
    width?: string;
    maxWidth?: string;
    showCloseButton?: boolean;
  }
  
  export const Modal: React.FC<ModalProps> = ({
    isOpen,
    onClose,
    title,
    children,
    width,
    maxWidth,
    showCloseButton = true
  }) => {
    // Обработка Escape
    useEffect(() => {
      if (!isOpen) return;
  
      const handleEscape = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          onClose();
        }
      };
  
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden'; // Блокируем скролл
  
      return () => {
        document.removeEventListener('keydown', handleEscape);
        document.body.style.overflow = 'unset';
      };
    }, [isOpen, onClose]);
  
    // Обработка клика по оверлею
    const handleOverlayClick = (event: React.MouseEvent<HTMLDivElement>) => {
      if (event.target === event.currentTarget) {
        onClose();
      }
    };
  
    if (!isOpen) return null;
  
    return (
      <Overlay onClick={handleOverlayClick}>
        <ModalContainer 
          width={width} 
          maxWidth={maxWidth}
          onClick={(e) => e.stopPropagation()}
        >
          {showCloseButton && (
            <CloseButton onClick={onClose} aria-label="Закрыть">
              <CircleX size={20} />
            </CloseButton>
          )}
          
          {title && <Title>{title}</Title>}
          {children}
        </ModalContainer>
      </Overlay>
    );
  };