// pages/admin/PostsPage.tsx
import { GenericCrudTableV2 } from '../../general/GenericCrudTableV2';
import { GenericEditModal } from '../../general/GenericEditModal';
import { GenericCreateModal } from '../../general/GenericCreateModal';
import api from '../../../../ts/api';
import { useState } from 'react';
import type { FilterParams } from '../../admin_types';

import { useNotification } from '../../../contexts/Notifications';
import { getChangedFields } from '../../../../helpers/func/utils';

// ###configs###
import type { Company } from './CompaniesConfigs';
import { companiesCreateFields, companiesEditFields, companiesColumns } from './CompaniesConfigs';


interface CompaniesResponse {
    companies: Company[];
    count: number;
    pagination: FilterParams;
}

export function CompaniesSection() {
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingCompany, setEditingCompany] = useState<Company | null>(null);

    const { showNotification } = useNotification();

    // ###GET_FUNC###
    const fetchPosts = async (params: FilterParams) => {
        try {
            const response = await api.get<CompaniesResponse>('/v1/admin/omnibus/companies', { params });
            
            // Гарантируем правильную структуру ответа
            const offset = response.data.pagination.offset
            const limit = response.data.pagination.limit
            let page = Math.round(offset / limit) + 1
            if (offset == 0) {
                page = 1;
            }
            console.log(`response.status=${response.status}; offset=${offset}; limit=${limit}; page=${page}`)
            return {
                data: response.data?.companies || [],
                pagination: {
                    page: page,
                    limit: limit,
                    total: response.data.count
                }
            };
        } 
        catch (error) {
            console.error('Error fetching companies:', error);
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
    const handleEdit = (company: Company) => {
        // Открыть модалку редактирования
        console.log('Edit company:', company);
        setEditingCompany(company);
        setIsEditModalOpen(true);
    };

    const handleEditSubmit = async (data: Partial<Company>) => {
        try {
            if (!editingCompany) return;
        
            // Отправляем только измененные поля
            const changedData = getChangedFields(editingCompany, data);
            
            if (Object.keys(changedData).length === 0) {
                showNotification({
                    type: 'info',
                    message: 'Нет изменений для сохранения',
                    position: 'bottom-right'
                });
                return;
            }
            console.table(changedData)
            const dataToSend = {...changedData, editable_company_id: editingCompany?.company_id}
            await api.patch(`/v1/admin/omnibus/company`, dataToSend);
            
            showNotification({
                type: 'success',
                message: 'Компания успешно обновлена',
                position: 'bottom-right'
            });
            // Обновляем таблицу
            setTimeout(() => {}, 500);
            
        } 
        catch (error) {
            console.error('Error updating company:', error);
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
        setEditingCompany(null);
    };


    // ###DELETE###
    const handleDelete = async (company: Company) => {
        if (window.confirm('Удалить предприятие?')) {
            try {
                await api.delete(`/v1/admin/omnibus/expense`, {params: {row_id_to_delete: company.company_id}});
                showNotification(
                    {
                        type: 'info',
                        message: 'Предприятие успешно удалено',
                        position: 'bottom-right'
                    }
                )
            }
            catch (error) {
                console.error('Error deleting company:', error);
                showNotification({
                    type: 'error',
                    message: `Ошибка при удалении: ${error}`,
                    position: 'bottom-right'
                });

            }
        }
    };

    // ###CREATE__MODAL###
    const handleCreateSubmit = async (data: Partial<Company>) => {
        console.log('Creating company:', data);
        try {
            const data_form = {
                company_name: data.company_name,
                company_code: data.company_code,
                region: data.region,
            }
            
            const response = await api.post(
                '/v1/admin/omnibus/expense', 
                data_form, 
            );
            showNotification(
                {
                    type: 'success',
                    message: 'Предприятие успешно добавлено',
                    position: 'bottom-right'
                }
            )
            setTimeout(() => {}, 500);
        }
        catch (error) {
            console.error('Error deleting company:', error);
            showNotification({
                type: 'error',
                message: `Ошибка при создании: ${error}`,
                position: 'bottom-right'
            });

        }
    };
    
    return (
        <>
        <GenericCrudTableV2<Company>
            title="Управление предприятиями"
            columns={companiesColumns}
            fetchData={fetchPosts}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onCreate={() => setIsCreateModalOpen(true)}
            idField='company_id'
        />

        <GenericEditModal<Company>
            isOpen={isEditModalOpen}
            onClose={handleCloseEditModal}
            item={editingCompany}
            fields={companiesEditFields}
            onSubmit={handleEditSubmit}
            title="Редактирование предприятия"
        />
        <GenericCreateModal<Company>
            isOpen={isCreateModalOpen}
            onClose={() => setIsCreateModalOpen(false)}
            fields={companiesCreateFields}
            onSubmit={handleCreateSubmit}
            title="Регистрация нового предприятия"
        />

        </>
    );
}