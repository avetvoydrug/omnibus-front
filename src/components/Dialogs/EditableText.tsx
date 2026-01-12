import { Edit } from 'lucide-react';
import { EditableContainer, Text, EditIcon } from './common/EditableText.styles';

interface EditableTextProps {
  value: string;
  placeholder?: string;
  onEdit: () => void;
  className?: string;
}

export default function EditableText({ 
  value, 
  placeholder = 'Not set', 
  onEdit,
  className 
}: EditableTextProps) {
  return (
    <EditableContainer onClick={onEdit} className={className}>
      <EditIcon>
        <Edit size={14} />
      </EditIcon>
      <Text>{value || placeholder}</Text>
    </EditableContainer>
  );
}