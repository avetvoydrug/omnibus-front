// components/Dialogs/AvatarUpdateDialog/AvatarUpdateDialog.styles.ts
import styled from 'styled-components';

export const FileInputContainer = styled.div`
  margin: 20px 0;
`;

export const PreviewContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 20px;
  border: 2px dashed ${props => props.theme.colors.primary}50;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.2);
`;

export const PreviewImage = styled.img`
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid ${props => props.theme.colors.primary};
`;

export const UploadArea = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 40px 20px;
  border: 2px dashed ${props => props.theme.colors.primary}50;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    border-color: ${props => props.theme.colors.primary};
    background: rgba(0, 0, 0, 0.2);
  }
`;

export const UploadIcon = styled.div`
  color: ${props => props.theme.colors.primary};
  opacity: 0.7;
`;

export const UploadText = styled.p`
  color: ${props => props.theme.colors.text};
  text-align: center;
  margin: 0;
  font-size: 0.9rem;
`;

export const FileInfo = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  color: ${props => props.theme.colors.text};
  font-size: 0.8rem;
`;

export const RemoveButton = styled.button`
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border: 1px solid ${props => props.theme.colors.primary}50;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.1);
  color: ${props => props.theme.colors.text};
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 0.8rem;

  &:hover {
    background: rgba(255, 255, 255, 0.2);
    border-color: ${props => props.theme.colors.primary};
  }
`;