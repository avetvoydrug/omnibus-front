import type { FieldConfig, ColumnDefinition } from "../../admin_types";


export interface Company {
    company_id: string;
    company_name: string;
    company_code: string;
    region: string;
    plan: number;
    created_at: string;
    updated_at: string;
}

export const companiesCreateFields: FieldConfig[] = [
    {
      key: 'company_name',
      label: 'Предприятие',
      placeholder: 'Введите название',
      type: 'text',
      required: true,
    },
    {
      key: 'company_code',
      label: 'Код предприятия',
      placeholder: 'Введите уникальный код',
      type: 'text',
      required: true,
    },
    {
      key: 'region',
      label: 'Регион',
      placeholder: 'Выберите регион',
      type: 'select',
      required: true,
      options: [
        { value: 'Север', label: 'Север' },
        { value: 'Урал', label: 'Урал' },
        { value: 'Якутия', label: 'Якутия' },
        { value: 'Юг', label: 'Юг' },
        { value: 'Центр', label: 'Центр' }
      ]
    },
    {
      key: 'plan',
      label: 'План',
      placeholder: 'Добавьте план',
      type: 'number',
      required: true,
    },
  ];


export const companiesEditFields: FieldConfig[] = [
    {
      key: 'company_name',
      label: 'Предприятие',
      placeholder: 'Введите название',
      type: 'text',
      required: true,
    },
    {
      key: 'company_code',
      label: 'Код предприятия',
      placeholder: 'Введите уникальный код',
      type: 'text',
      required: true,
    },
    {
      key: 'region',
      label: 'Регион',
      placeholder: 'Выберите регион',
      type: 'select',
      required: true,
      options: [
        { value: 'Север', label: 'Север' },
        { value: 'Урал', label: 'Урал' },
        { value: 'Якутия', label: 'Якутия' },
        { value: 'Юг', label: 'Юг' },
        { value: 'Центр', label: 'Центр' }
      ]
    },
    {
      key: 'plan',
      label: 'План',
      placeholder: 'Добавьте план',
      type: 'number',
      required: true,
    },
];


export const companiesColumns: ColumnDefinition<Company>[] = [
    {
        key: 'company_id',
        title: 'Id',
        sortable: false,
        render: (value: string) => value.substring(0, 6) + '...'
    },
    { key: 'company_name', title: 'Предприятие', sortable: false },
    { key: 'company_code', title: 'Код предприятия', sortable: false },
    { key: 'region', title: 'Регион', sortable: false },
    { 
      key: 'plan', 
      title: 'План млн ₽', 
      sortable: false,
      render: (value: unknown) => {
        const num = Number(value);
        return isNaN(num) ? String(value) : num.toFixed(2);
      }
    },
    { 
        key: 'created_at', 
        title: 'Дата создания', 
        sortable: true,
        render: (value: string) => new Date(value).toLocaleDateString()
    },
    { 
        key: 'updated_at', 
        title: 'Дата обновления', 
        sortable: false,
        render: (value: string) => new Date(value).toLocaleDateString()
    },
];