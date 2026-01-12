// pages/admin/PostsPage.tsx
import { GenericCrudTable } from '../../general/GenericCrudTable';
import { GenericCrudTableV2 } from '../../general/GenericCrudTableV2';
import { GenericEditModal } from '../../general/GenericEditModal';
import { GenericCreateModal } from '../../general/GenericCreateModal';
import api from '../../../../ts/api';
import { useState } from 'react';
import type { FilterParams } from '../../admin_types';

import { useNotification } from '../../../contexts/Notifications';
import { getChangedFields } from '../../../../helpers/func/utils';

// ###configs###
import type { Expense } from './expensesConfigs';
import { expenseCreateFields, expenseEditFields, expensesColumns } from './expensesConfigs';


interface ExpensesResponse {
    expenses: Expense[];
    count: number;
    pagination: FilterParams;
}

export function ExpensesSection() {
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

    const { showNotification } = useNotification();

    // ###GET_FUNC###
    const fetchPosts = async (params: FilterParams) => {
        try {
            const response = await api.get<ExpensesResponse>('/v1/admin/omnibus/expenses', { params });
            
            // Гарантируем правильную структуру ответа
            const offset = response.data.pagination.offset
            const limit = response.data.pagination.limit
            let page = Math.round(offset / limit) + 1
            if (offset == 0) {
                page = 1;
            }
            console.log(`response.status=${response.status}; offset=${offset}; limit=${limit}; page=${page}`)
            return {
                data: response.data?.expenses || [],
                pagination: {
                    page: page,
                    limit: limit,
                    total: response.data.count
                }
            };
        } 
        catch (error) {
            console.error('Error fetching expenses:', error);
            return {
                data: [],
                pagination: {
                    page: 1,
                    limit: 10,
                    total: 0
                }
                };
            }
        };


    // ###EDIT__MODAL###
    const handleEdit = (expense: Expense) => {
        // Открыть модалку редактирования
        console.log('Edit expense:', expense);
        setEditingExpense(expense);
        setIsEditModalOpen(true);
    };

    const handleEditSubmit = async (data: Partial<Expense>) => {
        try {
            if (!editingExpense) return;
        
            // Отправляем только измененные поля
            const changedData = getChangedFields(editingExpense, data);
            
            if (Object.keys(changedData).length === 0) {
                showNotification({
                    type: 'info',
                    message: 'Нет изменений для сохранения',
                    position: 'bottom-right'
                });
                return;
            }
            console.table(changedData)
            const dataToSend = {...changedData, editable_expense_id: editingExpense.expense_id}
            await api.patch(`/v1/admin/omnibus/expense`, dataToSend);
            
            showNotification({
                type: 'success',
                message: 'Затрата успешно обновлена',
                position: 'bottom-right'
            });
            // Обновляем таблицу
            setTimeout(() => {}, 500);
            
        } 
        catch (error) {
            console.error('Error updating expense:', error);
            showNotification({
                type: 'error',
                message: `Ошибка при обновлении: ${error}`,
                position: 'bottom-right'
            });
            throw error;
        }
        };
    
    const handleCloseEditModal = () => {
        setIsEditModalOpen(false);
        setEditingExpense(null);
    };


    // ###DELETE###
    const handleDelete = async (expense: Expense) => {
        if (window.confirm('Удалить Затрату?')) {
            try {
                await api.delete(`/v1/admin/omnibus/expense`, {params: {row_id_to_delete: expense.expense_id}});
                showNotification(
                    {
                        type: 'info',
                        message: 'Затрата успешно удалена',
                        position: 'bottom-right'
                    }
                )
            }
            catch (error) {
                console.error('Error deleting expense:', error);
                showNotification({
                    type: 'error',
                    message: `Ошибка при удалении: ${error}`,
                    position: 'bottom-right'
                });

            }
        }
    };

    // ###CREATE__MODAL###
    const handleCreateSubmit = async (data: Partial<Expense>) => {
        console.log('Creating expense:', data);
        try {
            const data_form = {
                company_name: data.company_name,
                cost: data.cost,
                cost_article: data.cost_article,
                cost_center: data.cost_center,
                description: data.description,
                status: data.status,
            }
            
            const response = await api.post(
                '/v1/admin/omnibus/expense', 
                data_form, 
            );
            showNotification(
                {
                    type: 'success',
                    message: 'Затрата успешно добавлена',
                    position: 'bottom-right'
                }
            )
            setTimeout(() => {}, 500);
        }
        catch (error) {
            console.error('Error deleting expense:', error);
            showNotification({
                type: 'error',
                message: `Ошибка при создании: ${error}`,
                position: 'bottom-right'
            });

        }
    };
    
    return (
        <>
        <GenericCrudTableV2<Expense>
            title="Управление затратами"
            columns={expensesColumns}
            fetchData={fetchPosts}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onCreate={() => setIsCreateModalOpen(true)}
            idField='expense_id'
        />

        <GenericEditModal<Expense>
            isOpen={isEditModalOpen}
            onClose={handleCloseEditModal}
            item={editingExpense}
            fields={expenseEditFields}
            onSubmit={handleEditSubmit}
            title="Редактирование затраты"
        />
        <GenericCreateModal<Expense>
            isOpen={isCreateModalOpen}
            onClose={() => setIsCreateModalOpen(false)}
            fields={expenseCreateFields}
            onSubmit={handleCreateSubmit}
            title="Создание новой затраты"
        />

        </>
    );
}