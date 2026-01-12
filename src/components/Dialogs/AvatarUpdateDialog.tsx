// components/Dialogs/AvatarUpdateDialog/AvatarUpdateDialog.tsx
import { useState, useRef } from 'react';
import { Upload, X, Loader, CheckCircle, AlertCircle } from 'lucide-react';
import api from '../../ts/api';
import { useNotification } from '../contexts/Notifications';
import { 
    Modal,
    Title,
    Description,
    SubmitButton,
    StatusMessage
} from './common/DialogsModal';
import { 
  FileInputContainer,
  PreviewContainer,
  PreviewImage,
  UploadArea,
  UploadIcon,
  UploadText,
  FileInfo,
  RemoveButton
} from './common/AvatarUpdateDialog.styles';

interface AvatarUpdateDialogProps {
    currentAvatarUrl?: string;
    onClose: () => void;
    onAvatarUpdate: (newAvatarUrl: string) => void;
}

export default function AvatarUpdateDialog({
    currentAvatarUrl,
    onClose,
    onAvatarUpdate
}: AvatarUpdateDialogProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentAvatarUrl || null);
  const [uploadStatus, setUploadStatus] = useState<{
    loading: boolean;
    success: boolean | null;
    message: string;
  }>({ loading: false, success: null, message: '' });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const { showNotification } = useNotification();

  // Валидация файла
  const validateFile = (file: File): { isValid: boolean; error?: string } => {
    // Проверка типа файла
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return { 
        isValid: false, 
        error: 'Please select a valid image file (JPEG, PNG, GIF, WebP)' 
      };
    }

    // Проверка размера файла (5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB в байтах
    if (file.size > maxSize) {
      return { 
        isValid: false, 
        error: 'File size must be less than 5MB' 
      };
    }

    return { isValid: true };
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validation = validateFile(file);
    if (!validation.isValid) {
      showNotification({
        type: 'error',
        message: validation.error || 'Invalid file',
        position: 'bottom-right'
      });
      return;
    }

    setSelectedFile(file);
    
    // Создаем preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewUrl(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploadStatus({ loading: true, success: null, message: 'Uploading...' });

    try {
      const formData = new FormData();
      formData.append('avatar', selectedFile);

      const response = await api.patch<{ avatar_s3_url: string }>(
        '/v1/update-avatar',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      setUploadStatus({
        loading: false,
        success: true,
        message: 'Avatar updated successfully!'
      });

      onAvatarUpdate(response.data.avatar_s3_url);
      
      showNotification({
        type: 'success',
        message: 'Avatar updated successfully!',
        position: 'bottom-right'
      });

      // Автоматически закрываем диалог через 1.5 секунды после успеха
      setTimeout(() => {
        onClose();
      }, 1500);

    } catch (err) {
      const errorMessage = `Failed to update avatar. ${err}`;
      setUploadStatus({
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

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file) {
      const validation = validateFile(file);
      if (!validation.isValid) {
        showNotification({
          type: 'error',
          message: validation.error || 'Invalid file',
          position: 'bottom-right'
        });
        return;
      }
      setSelectedFile(file);
      
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewUrl(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
  };

  return (
    <Modal onClose={onClose}>
      <Title>Update Avatar</Title>
      <Description>
        Select a new image for your profile. Supported formats: JPEG, PNG, GIF, WebP. Max size: 5MB.
      </Description>

      <FileInputContainer>
        {previewUrl ? (
          <PreviewContainer>
            <PreviewImage src={previewUrl} alt="Preview" />
            <FileInfo>
              <span>{selectedFile?.name}</span>
              <span>{(selectedFile?.size || 0) / 1024 / 1024} MB</span>
            </FileInfo>
            <RemoveButton onClick={handleRemoveFile}>
              <X size={16} />
              Remove
            </RemoveButton>
          </PreviewContainer>
        ) : (
          <UploadArea 
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onClick={() => fileInputRef.current?.click()}
          >
            <UploadIcon>
              <Upload size={32} />
            </UploadIcon>
            <UploadText>
              Click to browse or drag and drop your image here
            </UploadText>
          </UploadArea>
        )}
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
          onChange={handleFileSelect}
          style={{ display: 'none' }}
        />
      </FileInputContainer>

      <SubmitButton 
        onClick={handleUpload}
        $loading={uploadStatus.loading}
        disabled={uploadStatus.loading || !selectedFile}
      >
        {uploadStatus.loading ? <Loader size={16} /> : 'Update Avatar'}
      </SubmitButton>

      {uploadStatus.success !== null && (
        <StatusMessage $success={uploadStatus.success}>
          {uploadStatus.success ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          {uploadStatus.message}
        </StatusMessage>
      )}
    </Modal>
  );
}