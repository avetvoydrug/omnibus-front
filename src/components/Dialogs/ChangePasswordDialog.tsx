// components/ChangePasswordDialog/ChangePasswordDialog.tsx
import { useState } from 'react';
import { Eye, EyeOff, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import api from '../../ts/api';
import { useNotification } from '../contexts/Notifications';
import { Modal, Title, Description, InputGroup, Input, SubmitButton, StatusMessage } from './common/DialogsModal';
import styled from 'styled-components';
import { AxiosError } from 'axios';

// Интерфейсы
interface ChangePasswordDialogProps {
  onClose: () => void;
  onPasswordChangeSuccess?: () => void;
}

interface ChangePasswordResponse {
  status: string;
  details: string;
}

// Стилизованные компоненты
const PasswordInputGroup = styled.div`
  position: relative;
  width: 100%;
`;

const ToggleVisibilityButton = styled.button`
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: ${props => props.theme.colors.text}60;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.3s ease;

  &:hover {
    color: ${props => props.theme.colors.primary};
    background: ${props => props.theme.colors.primary}20;
  }
`;

const InputWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 15px;
  margin-bottom: 20px;
`;

// Основной компонент ChangePasswordDialog
export default function ChangePasswordDialog({ 
  onClose, 
  onPasswordChangeSuccess 
}: ChangePasswordDialogProps) {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [changeStatus, setChangeStatus] = useState<{
    loading: boolean;
    success: boolean | null;
    message: string;
  }>({ loading: false, success: null, message: '' });

  const { showNotification } = useNotification();

  const handleChangePassword = async () => {
    // Валидация
    if (!oldPassword.trim() || !newPassword.trim() || !confirmPassword.trim()) {
      setChangeStatus({
        loading: false,
        success: false,
        message: 'Please fill in all fields'
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setChangeStatus({
        loading: false,
        success: false,
        message: 'New passwords do not match'
      });
      return;
    }

    if (newPassword.length < 6) {
      setChangeStatus({
        loading: false,
        success: false,
        message: 'Password must be at least 6 characters long'
      });
      return;
    }

    setChangeStatus({ loading: true, success: null, message: 'Changing password...' });
    
    try {
      const response = await api.post<boolean>('/v1/change-password', {
        old_password: oldPassword.trim(),
        new_password: newPassword.trim(),
      });
      console.log(`response=${response.data}`)
      if (response.data) {
        setChangeStatus({
          loading: false,
          success: true,
          message: 'Password changed successfully!'
        });
        
        showNotification({
          type: 'success',
          message: 'Password changed successfully!',
          position: 'bottom-right'
        });
        
        // Очищаем поля при успехе
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
        
        // Вызываем колбэк при успешной смене пароля
        if (onPasswordChangeSuccess) {
          onPasswordChangeSuccess();
        }
      } else {
        setChangeStatus({
          loading: false,
          success: false,
          message: `${response.data}` || 'Password change failed'
        });
        showNotification({
          type: 'error',
          message: `${response.data}` || 'Password change failed',
          position: 'bottom-right'
        });
      }
    } 
    catch (err: AxiosError | unknown) {
        let errorMessage = ``
        if (err instanceof AxiosError) {
            errorMessage = `Err: ${err.response?.data.detail}`;
        }
        else {
            errorMessage = `Failed to update; Try again later`
        }
        setChangeStatus({
            loading: false,
            success: false,
            message: errorMessage
        });
        showNotification({
            type: 'error',
            message: errorMessage,
            position: 'bottom-right'
        });
    }
  };

  const isFormValid = oldPassword.trim() && 
                     newPassword.trim() && 
                     confirmPassword.trim() && 
                     newPassword === confirmPassword && 
                     newPassword.length >= 6;

  return (
    <Modal onClose={onClose}>
      <Title>Change Password</Title>
      <Description>Enter your current password and set a new one</Description>
      
      <InputWrapper>
        <PasswordInputGroup>
          <Input
            type={showOldPassword ? "text" : "password"}
            placeholder="Current Password"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            disabled={changeStatus.loading}
          />
          <ToggleVisibilityButton 
            type="button" 
            onClick={() => setShowOldPassword(!showOldPassword)}
          >
            {showOldPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </ToggleVisibilityButton>
        </PasswordInputGroup>

        <PasswordInputGroup>
          <Input
            type={showNewPassword ? "text" : "password"}
            placeholder="New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            disabled={changeStatus.loading}
          />
          <ToggleVisibilityButton 
            type="button" 
            onClick={() => setShowNewPassword(!showNewPassword)}
          >
            {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </ToggleVisibilityButton>
        </PasswordInputGroup>

        <PasswordInputGroup>
          <Input
            type={showConfirmPassword ? "text" : "password"}
            placeholder="Confirm New Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            disabled={changeStatus.loading}
          />
          <ToggleVisibilityButton 
            type="button" 
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
          >
            {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </ToggleVisibilityButton>
        </PasswordInputGroup>
      </InputWrapper>
      
      <InputGroup>
        <SubmitButton 
          onClick={handleChangePassword}
          $loading={changeStatus.loading}
          disabled={changeStatus.loading || !isFormValid}
        >
          {changeStatus.loading ? <Loader size={16} /> : 'Change Password'}
        </SubmitButton>
      </InputGroup>
      
      {changeStatus.success !== null && (
        <StatusMessage $success={changeStatus.success}>
          {changeStatus.success ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          {changeStatus.message}
        </StatusMessage>
      )}
    </Modal>
  );
}