// components/admin/GenericCreateModal.tsx
import { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import { X, Save, Upload, Image as ImageIcon } from 'lucide-react';
import type { FieldConfig } from '../admin_types';
import { ModalOverlay, ModalContent, ModalFooter, ModalHeader, ModalTitle, Form, FormField, Select, Checkbox, Label, TextArea, ErrorMessage, CheckboxContainer, Input, CloseButton, Button } from './ModalStyles';

// Используем те же стили что и в EditModal, добавляем новые
const FileUploadArea = styled.div<{ $isDragging: boolean }>`
  border: 2px dashed ${props => props.$isDragging ? '#007bff' : '#ddd'};
  border-radius: 8px;
  padding: 32px;
  text-align: center;
  background: ${props => props.$isDragging ? '#f0f8ff' : '#fafafa'};
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: #f5f5f5;
  }
`;

const FileInput = styled.input`
  display: none;
`;

const UploadIcon = styled.div`
  margin-bottom: 12px;
  color: #666;
`;

const UploadText = styled.p`
  margin: 0;
  color: #666;
  font-size: 14px;
`;

const FileList = styled.div`
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const FileItem = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px;
  background: #f8f9fa;
  border-radius: 4px;
`;

const RemoveFileButton = styled.button`
  background: none;
  border: none;
  color: #dc3545;
  cursor: pointer;
  padding: 2px;
  margin-left: auto;

  &:hover {
    color: #bd2130;
  }
`;

const RichTextEditor = styled.div`
  border: 1px solid #ddd;
  border-radius: 4px;
  overflow: hidden;

  .toolbar {
    display: flex;
    gap: 4px;
    padding: 8px;
    background: #f8f9fa;
    border-bottom: 1px solid #ddd;
  }

  .editor {
    min-height: 150px;
    padding: 12px;
    font-size: 14px;
    outline: none;

    &:focus {
      border-color: #007bff;
    }
  }
`;

const RangeContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const RangeValue = styled.span`
  min-width: 40px;
  text-align: center;
  font-weight: 500;
`;

const ColorPicker = styled.input`
  width: 40px;
  height: 40px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  padding: 0;
`;

// ... остальные стили из EditModal (ModalOverlay, ModalContent и т.д.)
// Скопируйте все стили из GenericEditModal

export interface CreateModalProps<T> {
    isOpen: boolean;
    onClose: () => void;
    fields: FieldConfig[];
    onSubmit: (data: Partial<T>) => Promise<void>;
    title?: string;
    initialData?: Partial<T>; // Начальные данные (например, для копирования)
  }

export function GenericCreateModal<T extends Record<string, any>>({
  isOpen,
  onClose,
  fields,
  onSubmit,
  title = 'Создание',
  initialData = {}
}: CreateModalProps<T>) {
  const [formData, setFormData] = useState<Partial<T>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [files, setFiles] = useState<Record<string, File[]>>({});

  const isInitialized = useRef(false);
  // Инициализация формы с дефолтными значениями
  useEffect(() => {
    if (isOpen && !isInitialized.current) {
        const initialFormData: Record<string, any> = {};
        
        fields.forEach(field => {
        // Используем значение из initialData или defaultValue или пустую строку
        if (initialData[field.key] !== undefined) {
            initialFormData[field.key] = initialData[field.key];
        } else if (field.defaultValue !== undefined) {
            initialFormData[field.key] = field.defaultValue;
        } else {
            // Устанавливаем пустые значения по типу
            switch (field.type) {
            case 'number':
            case 'range':
                initialFormData[field.key] = field.min || 0;
                break;
            case 'checkbox':
            case 'toggle':
                initialFormData[field.key] = false;
                break;
            case 'select':
                initialFormData[field.key] = '';
                break;
            case 'file-multiple':
                initialFormData[field.key] = [];
                break;
            default:
                initialFormData[field.key] = '';
            }
        }
        });

        setFormData(initialFormData as Partial<T>);
        setErrors({});
        setFiles({});
        isInitialized.current = true;
    }
    if (!isOpen) {
        isInitialized.current = false;
    }
  }, [fields, initialData, isOpen]);

  const handleInputChange = (key: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [key]: value
    }));
    
    if (errors[key]) {
      setErrors(prev => ({
        ...prev,
        [key]: ''
      }));
    }
  };

  // Обработка файлов
  const handleFileUpload = (key: string, fileList: FileList) => {
    const newFiles = Array.from(fileList);
    setFiles(prev => ({
      ...prev,
      [key]: [...(prev[key] || []), ...newFiles]
    }));
    
    if (fields.find(f => f.key === key)?.type === 'file-multiple') {
      handleInputChange(key, [...(formData[key] || []), ...newFiles.map(f => f.name)]);
    } else {
      handleInputChange(key, newFiles[0]?.name || '');
    }
  };

  const handleRemoveFile = (key: string, index: number) => {
    const newFiles = [...(files[key] || [])];
    newFiles.splice(index, 1);
    setFiles(prev => ({
      ...prev,
      [key]: newFiles
    }));
    
    if (fields.find(f => f.key === key)?.type === 'file-multiple') {
      handleInputChange(key, newFiles.map(f => f.name));
    } else {
      handleInputChange(key, '');
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = () => {
    setDragging(false);
  };

  const handleDrop = (key: string, e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    handleFileUpload(key, e.dataTransfer.files);
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    fields.forEach(field => {
      const value = formData[field.key];
      
      if (field.required) {
        if (value === undefined || value === null || value === '') {
          newErrors[field.key] = 'Это поле обязательно для заполнения';
        } else if (field.type === 'file-multiple' && (!Array.isArray(value) || value.length === 0)) {
          newErrors[field.key] = 'Необходимо загрузить хотя бы один файл';
        }
      }
      
      // Дополнительные проверки
      if (field.type === 'number' || field.type === 'range') {
        const numValue = Number(value);
        if (field.min !== undefined && numValue < field.min) {
          newErrors[field.key] = `Значение должно быть не меньше ${field.min}`;
        }
        if (field.max !== undefined && numValue > field.max) {
          newErrors[field.key] = `Значение должно быть не больше ${field.max}`;
        }
      }
    });
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    try {
      // Собираем данные формы + файлы
      const submitData = {
        ...formData,
        _files: files // отправляем файлы отдельно
      };
      
      await onSubmit(submitData);
      onClose();
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderField = (field: FieldConfig) => {
    const value = formData[field.key] ?? '';
    const error = errors[field.key];
    const fieldFiles = files[field.key] || [];

    const commonProps = {
      onChange: (e: React.ChangeEvent<any>) => handleInputChange(field.key, e.target.value),
      disabled: field.disabled || isSubmitting,
      placeholder: field.placeholder,
      required: field.required
    };

    switch (field.type) {
      case 'file':
        return (
          <FormField key={field.key}>
            <Label>{field.label}{field.required && ' *'}</Label>
            <FileUploadArea
              $isDragging={dragging}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(field.key, e)}
              onClick={() => document.getElementById(`file-input-${field.key}`)?.click()}
            >
              <UploadIcon>
                <Upload size={24} />
              </UploadIcon>
              <UploadText>Перетащите файл или кликните для выбора</UploadText>
              {field.accept && (
                <UploadText style={{ fontSize: '12px', marginTop: '4px' }}>
                  Разрешены: {field.accept}
                </UploadText>
              )}
              {value && (
                <FileList>
                  <FileItem>
                    <ImageIcon size={16} />
                    <span>{value}</span>
                    <RemoveFileButton
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveFile(field.key, 0);
                      }}
                    >
                      <X size={16} />
                    </RemoveFileButton>
                  </FileItem>
                </FileList>
              )}
            </FileUploadArea>
            <FileInput
              id={`file-input-${field.key}`}
              type="file"
              accept={field.accept}
              onChange={(e) => handleFileUpload(field.key, e.target.files!)}
            />
            {error && <ErrorMessage>{error}</ErrorMessage>}
          </FormField>
        );

      case 'file-multiple':
        return (
          <FormField key={field.key}>
            <Label>{field.label}{field.required && ' *'}</Label>
            <FileUploadArea
              $isDragging={dragging}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(field.key, e)}
              onClick={() => document.getElementById(`file-input-${field.key}`)?.click()}
            >
              <UploadIcon>
                <Upload size={24} />
              </UploadIcon>
              <UploadText>Перетащите файлы или кликните для выбора</UploadText>
              {field.accept && (
                <UploadText style={{ fontSize: '12px', marginTop: '4px' }}>
                  Разрешены: {field.accept}
                </UploadText>
              )}
              {fieldFiles.length > 0 && (
                <FileList>
                  {fieldFiles.map((file, index) => (
                    <FileItem key={index}>
                      <ImageIcon size={16} />
                      <span>{file.name}</span>
                      <span style={{ fontSize: '12px', color: '#666' }}>
                        ({(file.size / 1024).toFixed(1)} KB)
                      </span>
                      <RemoveFileButton
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveFile(field.key, index);
                        }}
                      >
                        <X size={16} />
                      </RemoveFileButton>
                    </FileItem>
                  ))}
                </FileList>
              )}
            </FileUploadArea>
            <FileInput
              id={`file-input-${field.key}`}
              type="file"
              multiple
              accept={field.accept}
              onChange={(e) => handleFileUpload(field.key, e.target.files!)}
            />
            {error && <ErrorMessage>{error}</ErrorMessage>}
          </FormField>
        );

      case 'richtext':
        return (
          <FormField key={field.key}>
            <Label>{field.label}{field.required && ' *'}</Label>
            <RichTextEditor>
              <div className="toolbar">
                {/* Простой тулбар для примера */}
                <button type="button" onClick={() => document.execCommand('bold')}>B</button>
                <button type="button" onClick={() => document.execCommand('italic')}>I</button>
                <button type="button" onClick={() => document.execCommand('underline')}>U</button>
              </div>
              <div
                className="editor"
                contentEditable
                onInput={(e) => handleInputChange(field.key, e.currentTarget.innerHTML)}
                dangerouslySetInnerHTML={{ __html: value as string }}
                style={{ minHeight: field.rows ? field.rows * 24 : 150 }}
              />
            </RichTextEditor>
            {error && <ErrorMessage>{error}</ErrorMessage>}
          </FormField>
        );

      case 'range':
        return (
          <FormField key={field.key}>
            <Label>{field.label}{field.required && ' *'}</Label>
            <RangeContainer>
              <Input
                type="range"
                min={field.min}
                max={field.max}
                step={field.step || 1}
                value={value}
                {...commonProps}
                style={{ flex: 1 }}
              />
              <RangeValue>{value}</RangeValue>
            </RangeContainer>
            {error && <ErrorMessage>{error}</ErrorMessage>}
          </FormField>
        );

      case 'color':
        return (
          <FormField key={field.key}>
            <Label>{field.label}{field.required && ' *'}</Label>
            <ColorPicker
              type="color"
              value={value}
              {...commonProps}
            />
            {error && <ErrorMessage>{error}</ErrorMessage>}
          </FormField>
        );

      case 'radio':
        return (
          <FormField key={field.key}>
            <Label>{field.label}{field.required && ' *'}</Label>
            {field.options?.map(option => (
              <CheckboxContainer key={option.value}>
                <input
                  type="radio"
                  name={field.key}
                  value={option.value}
                  checked={value === option.value}
                  onChange={(e) => handleInputChange(field.key, e.target.value)}
                  disabled={field.disabled || isSubmitting}
                />
                <Label style={{ fontWeight: 'normal' }}>{option.label}</Label>
              </CheckboxContainer>
            ))}
            {error && <ErrorMessage>{error}</ErrorMessage>}
          </FormField>
        );

      case 'toggle':
        return (
          <FormField key={field.key}>
            <CheckboxContainer>
              <input
                type="checkbox"
                checked={!!value}
                onChange={(e) => handleInputChange(field.key, e.target.checked)}
                disabled={field.disabled || isSubmitting}
                style={{ width: '40px', height: '20px' }}
              />
              <Label>{field.label}{field.required && ' *'}</Label>
            </CheckboxContainer>
            {error && <ErrorMessage>{error}</ErrorMessage>}
          </FormField>
        );

      // Обработка стандартных типов (как в EditModal)
      case 'textarea':
        return (
          <FormField key={field.key}>
            <Label>{field.label}{field.required && ' *'}</Label>
            <TextArea
              rows={field.rows || 4}
              cols={field.cols}
              value={value}
              {...commonProps}
            />
            {error && <ErrorMessage>{error}</ErrorMessage>}
          </FormField>
        );
      
      case 'select':
        return (
          <FormField key={field.key}>
            <Label>{field.label}{field.required && ' *'}</Label>
            <Select value={value} {...commonProps}>
              <option value="">{field.placeholder ? field.placeholder : 'Выберите'}...</option>
              {field.options?.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            {error && <ErrorMessage>{error}</ErrorMessage>}
          </FormField>
        );
      
      case 'checkbox':
        return (
          <FormField key={field.key}>
            <CheckboxContainer>
              <Checkbox
                type="checkbox"
                checked={!!value}
                onChange={(e) => handleInputChange(field.key, e.target.checked)}
                disabled={field.disabled || isSubmitting}
              />
              <Label>{field.label}{field.required && ' *'}</Label>
            </CheckboxContainer>
            {error && <ErrorMessage>{error}</ErrorMessage>}
          </FormField>
        );
      
      default:
        return (
          <FormField key={field.key}>
            <Label>{field.label}{field.required && ' *'}</Label>
            <Input
              type={field.type}
              value={value}
              min={field.min}
              max={field.max}
              step={field.step}
              {...commonProps}
            />
            {error && <ErrorMessage>{error}</ErrorMessage>}
          </FormField>
        );
    }
  };

  return (
    // JSX такой же как в EditModal, только без item
    <ModalOverlay $isOpen={isOpen}>
      <ModalContent>
        <ModalHeader>
          <ModalTitle>{title}</ModalTitle>
          <CloseButton onClick={onClose}>
            <X size={20} />
          </CloseButton>
        </ModalHeader>
        
        <Form onSubmit={handleSubmit}>
          {fields.map(renderField)}
          
          <ModalFooter>
            <Button 
              type="button" 
              variant="secondary" 
              onClick={onClose}
              disabled={isSubmitting}
            >
              Отмена
            </Button>
            <Button 
              type="submit" 
              variant="primary"
              disabled={isSubmitting}
            >
              <Save size={16} />
              {isSubmitting ? 'Создание...' : 'Создать'}
            </Button>
          </ModalFooter>
        </Form>
      </ModalContent>
    </ModalOverlay>
  );
}