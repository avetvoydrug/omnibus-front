// components/Dialogs/EditFieldDialog.tsx
import { useState } from 'react';
import { Loader, CheckCircle, AlertCircle } from 'lucide-react';
import api from '../../ts/api';
import { useNotification } from '../contexts/Notifications';
import { 
  Modal, 
  Title, 
  Description, 
  InputGroup, 
  Input, 
  SubmitButton, 
  StatusMessage 
} from './common/DialogsModal';
import { AxiosError } from 'axios';

interface EditFieldDialogProps {
  field: 'name' | 'last_name' | 'username';
  currentValue: string;
  onClose: () => void;
  onUpdate: (newValue: string) => void;
}

const FIELD_CONFIG = {
  name: {
    title: 'Change First Name',
    description: 'Enter your new first name',
    endpoint: '/v1/change-name',
    fieldName: 'new_name' as const,
    minLength: 2,
    maxLength: 70
  },
  last_name: {
    title: 'Change Last Name', 
    description: 'Enter your new last name',
    endpoint: '/v1/change-last-name',
    fieldName: 'new_last_name' as const,
    minLength: 2,
    maxLength: 70
  },
  username: {
    title: 'Change Username',
    description: 'Enter your new username',
    endpoint: '/v1/change-user-name', 
    fieldName: 'new_user_name' as const,
    minLength: 3,
    maxLength: 30
  }
};

interface ChangeNameResponse {
    status: string;
    message?: string;
};

export default function EditFieldDialog({ 
  field, 
  currentValue, 
  onClose, 
  onUpdate 
}: EditFieldDialogProps) {
  const [newValue, setNewValue] = useState(currentValue);
  const [updateStatus, setUpdateStatus] = useState<{
    loading: boolean;
    success: boolean | null;
    message: string;
  }>({ loading: false, success: null, message: '' });

  const { showNotification } = useNotification();
  const config = FIELD_CONFIG[field];

  const validateField = (value: string): { isValid: boolean; error?: string } => {
    if (value.length < config.minLength) {
      return { 
        isValid: false, 
        error: `Must be at least ${config.minLength} characters long` 
      };
    }

    if (value.length > config.maxLength) {
      return { 
        isValid: false, 
        error: `Must be less than ${config.maxLength} characters` 
      };
    }

    // Дополнительная валидация для username
    if (field === 'username') {
      const usernameRegex = /^[a-zA-Z0-9_]+$/;
      if (!usernameRegex.test(value)) {
        return { 
          isValid: false, 
          error: 'Username can only contain letters, numbers and underscores' 
        };
      }
    }

    return { isValid: true };
  };

  const handleUpdate = async () => {
    if (!newValue.trim() || newValue === currentValue) return;

    const validation = validateField(newValue.trim());
    if (!validation.isValid) {
      showNotification({
        type: 'error',
        message: validation.error || 'Invalid input',
        position: 'bottom-right'
      });
      return;
    }

    setUpdateStatus({ loading: true, success: null, message: 'Updating...' });

    try {
      const requestData = {
        [config.fieldName]: newValue.trim()
      };

      await api.patch<ChangeNameResponse>(config.endpoint, requestData);

      setUpdateStatus({
        loading: false,
        success: true,
        message: `${config.title} updated successfully!`
      });

      onUpdate(newValue.trim());
      
      showNotification({
        type: 'success',
        message: `${config.title} updated successfully!`,
        position: 'bottom-right'
      });

      // Автоматически закрываем через 1.5 секунды после успеха
      setTimeout(() => {
        onClose();
      }, 1500);

    } 
    catch (err: AxiosError | unknown) {  
        let errorMessage = ``
        if (err instanceof AxiosError) {
            errorMessage = `${err.response?.data.detail}`;
        }
        else {
            errorMessage = `Failed to update; Try again later`
        }
        setUpdateStatus({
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

  return (
    <Modal onClose={onClose}>
      <Title>{config.title}</Title>
      <Description>{config.description}</Description>
      
      <InputGroup>
        <Input
          type="text"
          placeholder={`Enter ${field.replace('_', ' ')}`}
          value={newValue}
          onChange={(e) => setNewValue(e.target.value)}
          disabled={updateStatus.loading}
          maxLength={config.maxLength}
        />
        <SubmitButton 
          onClick={handleUpdate}
          $loading={updateStatus.loading}
          disabled={updateStatus.loading || !newValue.trim() || newValue.trim() === currentValue}
        >
          {updateStatus.loading ? <Loader size={16} /> : 'Update'}
        </SubmitButton>
      </InputGroup>

      <div style={{ fontSize: '0.8rem', color: '#666', marginTop: '-10px', marginBottom: '10px' }}>
        {newValue.length}/{config.maxLength} characters
      </div>
      
      {updateStatus.success !== null && (
        <StatusMessage $success={updateStatus.success}>
          {updateStatus.success ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          {updateStatus.message}
        </StatusMessage>
      )}
    </Modal>
  );
}