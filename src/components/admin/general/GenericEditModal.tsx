// components/admin/GenericEditModal.tsx
import { useState, useEffect } from 'react';
import { X, Save } from 'lucide-react';
import type { FieldConfig, EditModalProps } from '../admin_types';
import { ModalOverlay, ModalContent, ModalFooter, ModalHeader, ModalTitle, Form, FormField, Select, Checkbox, Label, TextArea, ErrorMessage, CheckboxContainer, Input, CloseButton, Button } from './ModalStyles';


export function GenericEditModal<T extends Record<string, any>>({
    isOpen,
    onClose,
    item,
    fields,
    onSubmit,
    title = 'Редактирование',
    mode = 'edit'
}: EditModalProps<T>) {
  const [formData, setFormData] = useState<Partial<T>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (item) {
      setFormData({ ...item });
    } else {
      setFormData({});
    }
    setErrors({});
  }, [item, isOpen]);

  const handleInputChange = (key: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [key]: value
    }));
    
    // Clear error when user starts typing
    if (errors[key]) {
      setErrors(prev => ({
        ...prev,
        [key]: ''
      }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    fields.forEach(field => {
      if (field.required && (!formData[field.key] || formData[field.key] === '')) {
        newErrors[field.key] = 'Это поле обязательно для заполнения';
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
            await onSubmit(formData);
            onClose();
        } 
        catch (error) {
            console.error('Error submitting form:', error);
        } 
        finally {
            setIsSubmitting(false);
        }
  };

  const renderField = (field: FieldConfig) => {
    const value = formData[field.key] ?? '';
    const error = errors[field.key];
    
    const commonProps = {
      value: value as string | number,
      onChange: (e: React.ChangeEvent<any>) => handleInputChange(field.key, e.target.value),
      disabled: field.disabled || isSubmitting,
      placeholder: field.placeholder
    };

    switch (field.type) {
      case 'textarea':
        return (
          <FormField key={field.key}>
            <Label>{field.label}{field.required && ' *'}</Label>
            <TextArea {...commonProps} />
            {error && <ErrorMessage>{error}</ErrorMessage>}
          </FormField>
        );
      
      case 'select':
        return (
          <FormField key={field.key}>
            <Label>{field.label}{field.required && ' *'}</Label>
            <Select {...commonProps}>
              <option value="">Выберите...</option>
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
              {...commonProps}
            />
            {error && <ErrorMessage>{error}</ErrorMessage>}
          </FormField>
        );
    }
  };

  return (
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
              {isSubmitting ? 'Сохранение...' : 'Сохранить'}
            </Button>
          </ModalFooter>
        </Form>
      </ModalContent>
    </ModalOverlay>
  );
}