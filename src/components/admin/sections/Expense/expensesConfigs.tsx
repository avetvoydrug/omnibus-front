import type { FieldConfig, ColumnDefinition } from "../../admin_types";

export interface Expense {
    expense_id: string;
    company_name: string;
    cost_article: string;
    cost_center: string;
    cost: number;
    status: string;
    description: string;
    created_at: string;
    updated_at: string;
}

export const expenseCreateFields: FieldConfig[] = [
    {
      key: 'company_name',
      label: 'Предприятие',
      placeholder: 'Выберите предприятие',
      type: 'select',
        required: true,
        options: [
          { value: 'Волжский завод', label: 'Волжский завод' },
          { value: 'Комсомольский завод', label: 'Комсомольский завод' },
          { value: 'Уральский завод', label: 'Уральский завод' },
          { value: 'Уральский завод-2', label: 'Уральский завод-2' }
        ]
    },
    {
      key: 'cost_article',
      label: 'Статья затрат',
      placeholder: 'Выберите статью',
      type: 'select',
      required: true,
      options: [
        { value: 'Зарплата', label: 'Зарплата' },
        { value: 'Материалы', label: 'Материалы' },
        { value: 'Оборудование', label: 'Оборудование' },
        { value: 'Электричество', label: 'Электричество' },
        { value: 'Обслуживание техники', label: 'Обслуживание техники' }
      ]
    },
    {
        key: 'cost_center',
        label: 'Центр затрат',
        placeholder: 'Выберите центр',
        type: 'select',
        required: true,
        options: [
          { value: 'Шахта-1', label: 'Шахта-1' },
          { value: 'Шахта-34', label: 'Шахта-34' },
          { value: 'Шахта-2', label: 'Шахта-2' },
          { value: 'Ангар-Урал', label: 'Ангар-Урал' }
        ]
    },
    {
      key: 'cost',
      label: 'Сумма ₽',
      type: 'number',
      required: true,
      min: 0,
      defaultValue: 0
    },
    {
        key: 'status',
        label: 'Статус',
        placeholder: 'Выберите статус',
        type: 'select',
        required: true,
        options: [
          { value: 'success', label: 'success' },
          { value: 'failed', label: 'failed' },
          { value: 'aborted', label: 'aborted' },
          { value: 'pending', label: 'pending' }
        ]
    },
    {
      key: 'description',
      label: 'Подробное описание',
      type: 'textarea'
    },
  ];


export const expenseEditFields: FieldConfig[] = [
    {
        key: 'company_name',
        label: 'Предприятие',
        type: 'select',
        required: true,
        options: [
          { value: 'Волжский завод', label: 'Волжский завод' },
          { value: 'Комсомольский завод', label: 'Комсомольский завод' },
          { value: 'Уральский завод', label: 'Уральский завод' },
          { value: 'Уральский завод-2', label: 'Уральский завод-2' }
        ]
    },
    {
        key: 'cost_article',
        label: 'Статья затрат',
        type: 'text',
        required: true
    },
    {
        key: 'cost_center',
        label: 'Центр затрат',
        type: 'text',
        required: true
    },
    {
        key: 'cost',
        label: 'Сумма ₽',
        type: 'number',
        required: true
    },
    {
        key: 'status',
        label: 'Статус',
        type: 'select',
        required: true,
        options: [
          { value: 'success', label: 'success' },
          { value: 'failed', label: 'failed' },
          { value: 'aborted', label: 'aborted' },
          { value: 'pending', label: 'pending' }
        ]
    },
    {
        key: 'description',
        label: 'Описание',
        type: 'textarea'
    },
];

export const expensesColumns: ColumnDefinition<Expense>[] = [
    {
        key: 'expense_id',
        title: 'Id',
        sortable: false,
        render: (value: string) => value.substring(0, 6) + '...'
    },
    { key: 'company_name', title: 'Предприятие', sortable: false },
    { key: 'cost_article', title: 'Статья затрат', sortable: false },
    { key: 'cost_center', title: 'Центр затрат', sortable: false },
    { key: 'cost', title: 'Сумма ₽', sortable: false },
    { key: 'status', title: 'Статус', sortable: false },
    { 
        key: 'description', 
        title: 'Описание', 
        sortable: false,
        render: (value: string) => value.substring(0, 20) + '...'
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