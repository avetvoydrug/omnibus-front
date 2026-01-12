import type { ColumnDefinition } from "../../admin_types";


export interface Report {
    company_name: string;
    planning: number;
    fact_expenses_sum: number;
    deviation: number;
    deviation_percent: number
}


export const reportsColumns: ColumnDefinition<Report>[] = [
    { key: 'company_name', title: 'Предприятие', sortable: false },
    { 
      key: 'planning', 
      title: 'План млн ₽', 
      sortable: false,
      render: (value: unknown) => {
        const num = Number(value);
        return isNaN(num) ? String(value) : num.toFixed(2);
      }
    },
    { 
      key: 'fact_expenses_sum', 
      title: 'Факт млн ₽', 
      sortable: false,
      render: (value: unknown) => {
        const num = Number(value);
        return isNaN(num) ? String(value) : num.toFixed(2);
      }
    },
    { 
      key: 'deviation', 
      title: 'Отклонение', 
      sortable: false,
      render: (value: unknown) => {
        const num = Number(value);
        return isNaN(num) ? String(value) : num.toFixed(2);
      }
    },
    { 
      key: 'deviation_percent', 
      title: 'Отклонение %', 
      sortable: false,
      render: (value: unknown) => {
        const num = Number(value);
        return isNaN(num) ? String(value) : num.toFixed(2);
      }
    },
];