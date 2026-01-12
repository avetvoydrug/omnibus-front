// types/admin.ts
export interface ColumnDefinition<T> {
    key: keyof T;
    title: string;
    render?: (value: T[keyof T], item: T) => React.ReactNode;
    sortable?: boolean;
    filterable?: boolean;
}

// admin_types.ts
export interface FieldConfig {
    key: string;
    label: string;
    type: 'text' | 'number' | 'email' | 'password' | 'textarea' | 'select' | 'checkbox' | 'date' | 'file' | 'file-multiple' | 'richtext' | 'radio' | 'color' | 'range' | 'toggle';
    options?: { value: string | number; label: string }[]; // для select и radio
    required?: boolean;
    disabled?: boolean;
    placeholder?: string;
    defaultValue?: unknown; // Значение по умолчанию для создания
    accept?: string; // для file, например "image/*,.pdf"
    multiple?: boolean; // для file
    min?: number; // для number и range
    max?: number; // для number и range
    step?: number; // для number и range
    rows?: number; // для textarea
    cols?: number; // для textarea и richtext
  }
  
export interface EditModalProps<T> {
    isOpen: boolean;
    onClose: () => void;
    item: T | null;
    fields: FieldConfig[];
    onSubmit: (data: Partial<T>) => Promise<void>;
    title?: string;
    mode?: 'create' | 'edit';
}

export interface FilterOption {
    field: string;
    value: string;
    operator: 'eq' | 'contains' | 'gt' | 'lt' | 'gte' | 'lte';
}
  
export interface SortOption {
    field: string;
    direction: 'asc' | 'desc';
}
  
export interface Pagination {
    page: number;
    limit: number;
    total: number;
}

export interface FilterParams {
    limit: number;
    offset: number;
    sort: 'asc' | 'desc'
}