// components/WithdrawDialog/WithdrawDialog.tsx
import { useState } from 'react';
import { Wallet, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import api from '../../ts/api';
import { useNotification } from '../contexts/Notifications';
import { Modal, Title, Description, InputGroup, Input, SubmitButton, StatusMessage } from './common/DialogsModal';
import { WalletUpdateDialog } from './common/WalletUpdateDialog';
import { 
  WalletAddressSection, 
  WalletAddressLabel, 
  AddressContainer, 
  AddressText,
  ChangeWalletButton 
} from './common/WalletComponents';

// Интерфейсы
interface WithdrawDialogProps {
  walletAddress: string;
  onClose: () => void;
  onWithdrawSuccess: (amount: number) => void;
  onWalletAddressUpdate: (newAddress: string) => void;
}

interface WithdrawResponse {
  status: string;
  amount?: string;
  balance?: string;
  details: string;
  tx_hash?: string;
}

export default function WithdrawDialog({ 
  walletAddress, 
  onClose, 
  onWithdrawSuccess,
  onWalletAddressUpdate
}: WithdrawDialogProps) {
  const [amount, setAmount] = useState('');
  const [showWalletDialog, setShowWalletDialog] = useState(false);
  const [withdrawStatus, setWithdrawStatus] = useState<{
    loading: boolean;
    success: boolean | null;
    message: string;
    amount?: number;
    balance?: number;
    tx_hash?: string;
  }>({ loading: false, success: null, message: '' });

  const { showNotification } = useNotification();

  const handleWithdraw = async () => {
    if (!amount.trim() || isNaN(Number(amount))) return;
    
    setWithdrawStatus({ loading: true, success: null, message: 'Processing withdrawal...' });
    
    try {
      const response = await api.post<WithdrawResponse>('/v1/ton/withdraw', {
        jetton_amount: amount.trim(),
      });
      
      if (response.data.status === 'success') {
        const withdrawnAmount = Number(response.data.amount);
        const withdrawNewBalance = Number(response.data.balance);
        setWithdrawStatus({
          loading: false,
          success: true,
          message: 'Success!',
          amount: withdrawnAmount,
          balance: withdrawNewBalance,
          tx_hash: response.data.tx_hash,
        });
        onWithdrawSuccess(withdrawnAmount);
        showNotification({
          type: 'success',
          message: `Success! Withdrawn ${withdrawnAmount} TOKEN to your wallet`,
          position: 'bottom-right'
        });
        setAmount('');
      } else {
        setWithdrawStatus({
          loading: false,
          success: false,
          message: response.data.details || 'Withdrawal failed'
        });
        showNotification({
          type: 'error',
          message: response.data.details || 'Withdrawal failed',
          position: 'bottom-right'
        });
      }
    } catch (err) {
      setWithdrawStatus({
        loading: false,
        success: false,
        message: 'Network error. Please try again.'
      });
      showNotification({
        type: 'error',
        message: `Network error. Please try again. ${err}`,
        position: 'bottom-right'
      });
    }
  };

  const handleWalletUpdate = (newAddress: string) => {
    onWalletAddressUpdate(newAddress);
    setShowWalletDialog(false);
  };

  return (
    <>
      <Modal onClose={onClose}>
        <Title>Withdraw ABC Tokens</Title>
        <Description>Tokens will be sent to your registered wallet:</Description>
        
        <WalletAddressSection>
          <WalletAddressLabel>
            <Wallet size={18} />
            Your Wallet Address
          </WalletAddressLabel>
          <AddressContainer>
            <AddressText>{walletAddress}</AddressText>
          </AddressContainer>
          <ChangeWalletButton onClick={() => setShowWalletDialog(true)}>
            Change Wallet
          </ChangeWalletButton>
        </WalletAddressSection>
        
        <InputGroup>
          <Input
            type="number"
            placeholder="Enter amount to withdraw"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            disabled={withdrawStatus.loading}
          />
          <SubmitButton 
            onClick={handleWithdraw}
            $loading={withdrawStatus.loading}
            disabled={withdrawStatus.loading || !amount.trim() || isNaN(Number(amount))}
          >
            {withdrawStatus.loading ? <Loader size={16} /> : 'Withdraw'}
          </SubmitButton>
        </InputGroup>
        
        {withdrawStatus.success !== null && (
          <StatusMessage $success={withdrawStatus.success}>
            {withdrawStatus.success ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
            {withdrawStatus.success ? (
              `Success! Withdrawn ${withdrawStatus.amount} TOKEN to your wallet`
            ) : (
              withdrawStatus.message
            )}
          </StatusMessage>
        )}
      </Modal>

      {showWalletDialog && (
        <WalletUpdateDialog
          onClose={() => setShowWalletDialog(false)}
          onUpdate={handleWalletUpdate}
        />
      )}
    </>
  );
}