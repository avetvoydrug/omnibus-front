// components/DepositDialog/DepositDialog.tsx
import { useState } from 'react';
import { Copy, Wallet, ExternalLink, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import api from '../../ts/api';
import { useCopyToClipboard } from '../../helpers/func/useCopyToClipboard';
import { useNotification } from '../contexts/Notifications';
import { Modal, Title, Description, InputGroup, Input, SubmitButton, StatusMessage } from './common/DialogsModal';
import { WalletUpdateDialog } from './common/WalletUpdateDialog';
import { 
  WalletAddressSection, 
  WalletAddressLabel, 
  AddressContainer, 
  AddressText, 
  CopyButton,
  UserWalletSection,
  UserWalletInfo,
  ChangeWalletButton,
  GuideLink 
} from './common/WalletComponents';

// Интерфейсы
interface DepositDialogProps {
  walletAddress: string;
  onClose: () => void;
  onDepositSuccess: (amount: number) => void;
  onWalletAddressUpdate: (newAddress: string) => void;
}

interface DepositResponse {
  status: string;
  amount?: string;
  details: string;
}

// Основной компонент DepositDialog
export default function DepositDialog({ 
  walletAddress, 
  onClose, 
  onDepositSuccess,
  onWalletAddressUpdate
}: DepositDialogProps) {
  const [txId, setTxId] = useState('');
  const [showWalletDialog, setShowWalletDialog] = useState(false);
  const [depositStatus, setDepositStatus] = useState<{
    loading: boolean;
    success: boolean | null;
    message: string;
    amount?: number;
  }>({ loading: false, success: null, message: '' });

  const { copyToClipboard, isCopied } = useCopyToClipboard();
  const { showNotification } = useNotification();

  const depositWalletAddress = "0QDoI-GjfyZpMEWL13XolKYyS5PavIn72OE1yICpVffboVaM";

  const handleCopyAddress = async () => {
    const success = await copyToClipboard(depositWalletAddress);
    if (success) {
      showNotification({
        type: 'success',
        message: 'Address copied to clipboard!',
        position: 'bottom-right'
      });
    }
  };

  const handleDeposit = async () => {
    if (!txId.trim()) return;
    
    setDepositStatus({ loading: true, success: null, message: 'Processing...' });
    
    try {
      const response = await api.post<DepositResponse>('/v1/ton/deposit', {
        tx_hash: txId.trim(),
      });
      
      if (response.data.status === 'success') {
        const amount = Number(response.data.amount);
        setDepositStatus({
          loading: false,
          success: true,
          message: 'Success!',
          amount
        });
        onDepositSuccess(amount);
        showNotification({
          type: 'success',
          message: `Success! Added ${amount} TOKEN to your balance`,
          position: 'bottom-right'
        });
        setTxId('');
      } else {
        setDepositStatus({
          loading: false,
          success: false,
          message: response.data.details || 'Deposit failed'
        });
        showNotification({
          type: 'error',
          message: response.data.details || 'Deposit failed',
          position: 'bottom-right'
        });
      }
    } catch (err) {
      setDepositStatus({
        loading: false,
        success: false,
        message: 'Network error. Please try again.'
      });
      showNotification({
        type: 'error',
        message: `Network error. Please try again.${err}`,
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
        <Title>Deposit ABC Tokens</Title>
        <Description>To deposit, send ABC tokens to this address:</Description>
        
        <WalletAddressSection>
          <WalletAddressLabel>
            <Wallet size={18} />
            Deposit Address
          </WalletAddressLabel>
          <AddressContainer $clickable onClick={handleCopyAddress}>
            <AddressText>{depositWalletAddress}</AddressText>
            <CopyButton $copied={isCopied}>
              {isCopied ? 'Copied!' : <Copy size={16} />}
            </CopyButton>
          </AddressContainer>
        </WalletAddressSection>
        
        <UserWalletSection>
          <UserWalletInfo>
            <Wallet size={16} />
            Deposit will be expected from: {walletAddress}
          </UserWalletInfo>
          <ChangeWalletButton onClick={() => setShowWalletDialog(true)}>
            Change
          </ChangeWalletButton>
        </UserWalletSection>
        
        <InputGroup>
          <Input
            type="text"
            placeholder="Enter transaction ID"
            value={txId}
            onChange={(e) => setTxId(e.target.value)}
            disabled={depositStatus.loading}
          />
          <SubmitButton 
            onClick={handleDeposit}
            $loading={depositStatus.loading}
            disabled={depositStatus.loading || !txId.trim()}
          >
            {depositStatus.loading ? <Loader size={16} /> : 'Deposit'}
          </SubmitButton>
        </InputGroup>
        
        {depositStatus.success !== null && (
          <StatusMessage $success={depositStatus.success}>
            {depositStatus.success ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
            {depositStatus.success ? (
              `Success! Added ${depositStatus.amount} TOKEN to your balance`
            ) : (
              depositStatus.message
            )}
          </StatusMessage>
        )}
        
        <GuideLink href="#" target="_blank" rel="noopener noreferrer">
          <ExternalLink size={16} />
          Simple deposit guide
        </GuideLink>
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