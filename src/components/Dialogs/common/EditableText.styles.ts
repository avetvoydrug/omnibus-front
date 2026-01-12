// components/EditableText/EditableText.styles.ts
import styled from 'styled-components';

export const EditableContainer = styled.span`
  position: relative;
  display: inline-block;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.3s ease;
  
  &:hover {
    background: rgba(255, 255, 255, 0.1);
    padding: 2px 6px;
  }
`;

export const Text = styled.span`
  color: ${props => props.theme.colors.primary};
  z-index: 1000;
`;

export const EditIcon = styled.div`
  position: absolute;
  right: -5px;
  top: 80%;
  transform: translateY(-50%);
  color: ${props => props.theme.colors.text}c0;
  opacity: 0;
  transition: opacity 0.3s ease;
  z-index: 99;
  
  ${EditableContainer}:hover & {
    opacity: 1;
  }
`;