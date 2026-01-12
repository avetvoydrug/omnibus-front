import styled from 'styled-components';

export const ModalOverlay = styled.div<{ $isOpen: boolean }>`
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: ${props => props.$isOpen ? 'flex' : 'none'};
    align-items: center;
    justify-content: center;
    z-index: 1000;
`;

export const ModalContent = styled.div`
    border-radius: 8px;
    padding: 24px;
    width: 90%;
    max-width: 600px;
    max-height: 90vh;
    overflow-y: auto;

    border: ${props => `1px solid ${props.theme.colors.text}`};
    background: ${props => props.theme.colors.background};
    color: ${props => props.theme.colors.text};
`;

export const ModalHeader = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 16px;
    border-bottom: ${props => `1px solid ${props.theme.colors.text}`};
`;

export const ModalTitle = styled.h3`
    margin: 0;
    font-size: 20px;
`;

export const CloseButton = styled.button`
    border: ${props => `1px solid ${props.theme.colors.text}`};
    background: ${props => props.theme.colors.background};
    color: ${props => props.theme.colors.text};
    cursor: pointer;
    padding: 4px;
    border-radius: 4px;
    
    &:hover {
        background: ${props => props.theme.colors.text};
        color: ${props => props.theme.colors.accent};
    }
`;

export const Form = styled.form`
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
`;

export const FormField = styled.div`
    display: flex;
    flex-direction: column;
    gap: 6px;
`;

export const Label = styled.label`
    font-weight: 500;
    color: ${props => props.theme.colors.text_label};
`;

export const Input = styled.input`
    width: 40vh;
    padding: 8px 12px;
    border-radius: 4px;
    font-size: 14px;

    border: ${props => `1px solid ${props.theme.colors.text}`};
    background: ${props => props.theme.colors.card};
    color: ${props => props.theme.colors.text};
    
    &:focus {
        outline: none;
        border-color: #007bff;
    }
`;

export const TextArea = styled.textarea`
    width: 40vh;
    padding: 8px 12px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 14px;
    min-height: 80px;
    resize: vertical;
    font-family: inherit;

    border: ${props => `1px solid ${props.theme.colors.text}`};
    background: ${props => props.theme.colors.card};
    color: ${props => props.theme.colors.text};
    
    &:focus {
        outline: none;
        border-color: #007bff;
    }
`;

export const Select = styled.select`
    width: 40vh;
    height: 3vh;
    padding: 8px 12px;
    border-radius: 4px;
    font-size: 14px;
    border: ${props => `1px solid ${props.theme.colors.text}`};
    background: ${props => props.theme.colors.card};
    color: ${props => props.theme.colors.text};

    &:focus {
        outline: none;
        border-color: #007bff;
    }
`;

export const CheckboxContainer = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
`;

export const Checkbox = styled.input`
    width: 16px;
    height: 16px;
`;

export const ErrorMessage = styled.span`
    color: #dc3545;
    font-size: 12px;
`;

export const ModalFooter = styled.div`
    display: flex;
    justify-content: flex-end;
    gap: 12px;
    margin-top: 24px;
    padding-top: 16px;
    border-top: 1px solid #e9ecef;
`;

export const Button = styled.button<{ variant?: 'primary' | 'secondary' }>`
    padding: 8px 16px;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 14px;
    
    ${props => props.variant === 'primary' ? `
        background: #007bff;
        color: white;
        
        &:hover:not(:disabled) {
        background: #0056b3;
        }
    ` : `
        background: #6c757d;
        color: white;
        
        &:hover:not(:disabled) {
        background: #545b62;
        }
    `}
    
    &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }
`;