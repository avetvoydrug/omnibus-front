// components/common/WalletUpdateDialog/WalletUpdateDialog.tsx
import { useState } from 'react';
import { CheckCircle, AlertCircle, Loader } from 'lucide-react';
import api from '../../../ts/api';
import { useNotification } from '../../contexts/Notifications';
import { Modal, Title, Description, InputGroup, Input, SubmitButton, StatusMessage } from './DialogsModal';

interface WalletUpdateResponse {
  status: string;
  details: string;
  address: string;
}

interface WalletUpdateDialogProps {
  onClose: () => void;
  onUpdate: (address: string) => void;
}

export const WalletUpdateDialog: React.FC<WalletUpdateDialogProps> = ({ onClose, onUpdate }) => {
  const [newAddress, setNewAddress] = useState('');
  const [status, setStatus] = useState<{ loading: boolean; success: boolean | null; message: string }>({
    loading: false,
    success: null,
    message: ''
  });
  const { showNotification } = useNotification();

  const handleSubmit = async () => {
    if (!newAddress.trim()) return;
    
    setStatus({ loading: true, success: null, message: 'Updating...' });
    
    try {
      const response = await api.patch<WalletUpdateResponse>('/v1/update-wallet-address', {
        address: newAddress.trim(),
      });
      
      if (response.data.status === 'success') {
        setStatus({ loading: false, success: true, message: 'Wallet address updated successfully!' });
        onUpdate(response.data.address || newAddress.trim());
        showNotification({
          type: 'success',
          message: 'Wallet address updated successfully!',
          position: 'bottom-right'
        });
        setTimeout(onClose, 1000);
      } else {
        setStatus({ loading: false, success: false, message: response.data.details || 'Update failed' });
        showNotification({
          type: 'error',
          message: response.data.details || 'Update failed',
          position: 'bottom-right'
        });
      }
    } catch (err) {
      setStatus({ loading: false, success: false, message: 'Network error. Please try again.' });
      showNotification({
        type: 'error',
        message: `Network error. Please try again. ${err}`,
        position: 'bottom-right'
      });
    }
  };

  return (
    <Modal onClose={onClose}>
      <Title>Change Wallet Address</Title>
      <Description>Enter new TON wallet address:</Description>
      
      <InputGroup>
        <Input
          type="text"
          placeholder="New wallet address"
          value={newAddress}
          onChange={(e) => setNewAddress(e.target.value)}
          disabled={status.loading}
        />
        <SubmitButton 
          onClick={handleSubmit}
          $loading={status.loading}
          disabled={status.loading || !newAddress.trim()}
        >
          {status.loading ? <Loader size={16} /> : 'Update'}
        </SubmitButton>
      </InputGroup>
      
      {status.success !== null && (
        <StatusMessage $success={status.success}>
          {status.success ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          {status.message}
        </StatusMessage>
      )}
    </Modal>
  );
};