// components/common/WalletComponents/WalletComponents.tsx
import styled from 'styled-components';


export const WalletAddressSection = styled.div`
  background: rgba(0, 0, 0, 0.3);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  border: 1px solid ${props => props.theme.colors.primary}30;
`;

export const WalletAddressLabel = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  color: ${props => props.theme.colors.text};
  font-weight: 600;
  margin-bottom: 10px;
`;

export const AddressContainer = styled.div<{ $clickable?: boolean }>`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  border: 1px solid ${props => props.theme.colors.primary}20;
  cursor: ${props => props.$clickable ? 'pointer' : 'default'};
  transition: all 0.3s ease;

  ${props => props.$clickable && `
    &:hover {
      border-color: ${props.theme.colors.primary};
      background: rgba(255, 255, 255, 0.15);
    }
  `}
`;

export const AddressText = styled.code`
  color: ${props => props.theme.colors.primary};
  font-family: 'Courier New', monospace;
  font-size: 0.9rem;
  flex: 1;
  word-break: break-all;
`;

export const CopyButton = styled.button<{ $copied: boolean }>`
  background: ${props => props.$copied 
    ? `linear-gradient(135deg, ${props.theme.colors.secondary}, ${props.theme.colors.primary})` 
    : 'rgba(255, 255, 255, 0.1)'
  };
  border: 1px solid ${props => props.$copied ? 'transparent' : props.theme.colors.primary}40;
  border-radius: 6px;
  color: ${props => props.$copied ? '#000' : props.theme.colors.primary};
  padding: 6px 10px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 0.8rem;
  font-weight: 600;

  &:hover {
    background: ${props => props.theme.colors.primary}20;
  }
`;

export const UserWalletSection = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 25px;
  padding: 15px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 12px;
`;

export const UserWalletInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  color: ${props => props.theme.colors.text}90;
`;

export const ChangeWalletButton = styled.button`
  background: linear-gradient(135deg, ${props => props.theme.colors.primary}20, ${props => props.theme.colors.secondary}20);
  border: 1px solid ${props => props.theme.colors.primary}40;
  border-radius: 8px;
  color: ${props => props.theme.colors.primary};
  padding: 8px 16px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;

  &:hover {
    background: linear-gradient(135deg, ${props => props.theme.colors.primary}30, ${props => props.theme.colors.secondary}30);
    border-color: ${props => props.theme.colors.primary};
  }
`;

export const GuideLink = styled.a`
  display: flex;
  align-items: center;
  gap: 8px;
  color: ${props => props.theme.colors.primary};
  text-decoration: none;
  font-weight: 600;
  transition: all 0.3s ease;
  justify-content: center;

  &:hover {
    color: ${props => props.theme.colors.secondary};
  }
`;