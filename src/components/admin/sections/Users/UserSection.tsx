// pages/admin/PostsPage.tsx
import { useState } from 'react';
import { GenericCrudTable } from '../../general/GenericCrudTable';
import { GenericCrudTableV2 } from '../../general/GenericCrudTableV2';
import { GenericEditModal } from '../../general/GenericEditModal';
import api from '../../../../ts/api';
// import { useState } from 'react';
import type { ColumnDefinition, FilterParams, FieldConfig } from '../../admin_types';
import { useNotification } from '../../../contexts/Notifications';
import { getChangedFields } from '../../../../helpers/func/utils';

interface User {
    user_id: string;
    telegram_id: string;
    username: string;
    first_name: string;
    last_name: string;
    referral_code: string;
    user_wallet_address: string;
    raw_user_wallet_address: string;
    avatar_s3_url: string;
    is_blocked: boolean;
    password_constraint: boolean;
    created_at: string;
    updated_at: string;
}
interface UsersResponse {
    users: User[];
    count: number;
    pagination: FilterParams;
}

const userEditFields: FieldConfig[] = [
    {
        key: 'username',
        label: 'Логин',
        type: 'text',
        required: true
    },
    {
        key: 'first_name',
        label: 'Имя',
        type: 'text',
        required: true
    },
    {
        key: 'last_name',
        label: 'Фамилия',
        type: 'text'
    },
    {
        key: 'telegram_id',
        label: 'Код сотрудника',
        type: 'text',
        required: true
    },
    {
        key: 'referral_code',
        label: 'Реферальный код',
        type: 'text'
    },
    {
        key: 'user_wallet_address',
        label: 'Адрес кошелька',
        type: 'text'
    },
    {
        key: 'is_blocked',
        label: 'Блокировка?',
        type: 'checkbox'
    },
    {
        key: 'password_constraint',
        label: 'Парольные ограничения?',
        type: 'checkbox'
    }
];

const userColumns: ColumnDefinition<User>[] = [
    {
        key: 'user_id', 
        title: 'Id', 
        sortable: false,
        render: (value: string) => value.substring(0, 6) + '...'
    },
    { key: 'telegram_id', title: 'Код сотрудника', sortable: false },
    { key: 'username', title: 'Логин', sortable: false },
    { key: 'first_name', title: 'Имя', sortable: false },
    { key: 'last_name', title: 'Фамилия', sortable: false },
    { key: 'referral_code', title: 'Реферальный код', sortable: false },
    { 
        key: 'user_wallet_address', 
        title: 'Адрес кошелька', 
        sortable: false,
        render: (value: string | null) => value ? value.substring(0, 6) + '...' : null
    },
    { 
        key: 'raw_user_wallet_address', 
        title: 'Адрес кошелька (сырой)', 
        sortable: false,
        render: (value: string | null) => value ? value.substring(0, 6) + '...' : null
    },
    { key: 'avatar_s3_url', title: 'Avatar-URL (S3)', sortable: false },
    { 
        key: 'is_blocked', 
        title: 'Блокировка?', 
        sortable: false,
        render: (value: boolean) => `${value}`
    },
    { 
        key: 'password_constraint',
        title: 'Парольные ограничения?',
        sortable: false,
        render: (value: boolean) => `${value}`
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

export function EmployeesSection() {
    // const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const { showNotification } = useNotification();

    const fetchUsers = async (params: FilterParams) => {
        try {
            const response = await api.get<UsersResponse>('/v1/admin/users', { params });
            
            // Гарантируем правильную структуру ответа
            const offset = response.data.pagination.offset
            const limit = response.data.pagination.limit
            let page = Math.round(offset / limit) + 1
            if (offset == 0) {
                page = 1;
            }
            console.log(`response.status=${response.status}; offset=${offset}; limit=${limit}; page=${page}`)
            return {
                data: response.data?.users || [],
                pagination: {
                    page: page,
                    limit: limit,
                    total: response.data.count
                }
            };
        } 
        catch (error) {
            console.error('Error fetching users:', error);
            showNotification(
                {
                    type: 'error',
                    message: `Error fetching users: ${error}`,
                    position: 'bottom-right'
                }
            )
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

    const handleEdit = (user: User) => {
        // Открыть модалку редактирования
        console.log('Edit user:', user);
        setEditingUser(user);
        setIsEditModalOpen(true);
    };
    const handleEditSubmit = async (data: Partial<User>) => {
        try {
          if (!editingUser) return;
      
          // Отправляем только измененные поля
          const changedData = getChangedFields(editingUser, data);
          
          if (Object.keys(changedData).length === 0) {
            showNotification({
              type: 'info',
              message: 'Нет изменений для сохранения',
              position: 'bottom-right'
            });
            return;
          }
          console.table(changedData)
          const dataToSend = {...changedData, editable_user_id: editingUser.user_id}
          await api.patch(`/v1/admin/users`, dataToSend);
          
          showNotification({
            type: 'success',
            message: 'Пользователь успешно обновлен',
            position: 'bottom-right'
          });
          // Обновляем таблицу
          setTimeout(() => {
            // Можно добавить force reload или обновление состояния
        }, 500);
          
        } catch (error) {
          console.error('Error updating user:', error);
          showNotification({
            type: 'error',
            message: `Ошибка при обновлении: ${error}`,
            position: 'bottom-right'
        });
          throw error;
        }
      };


    const handleCloseModal = () => {
        setIsEditModalOpen(false);
        setEditingUser(null);
    };

    const handleDelete = async (post: User) => {
        if (window.confirm('Удалить Пользователя?')) {
            await api.delete(`/v1/user/${post.user_id}`);
            // Обновить таблицу
            showNotification(
                {
                    type: 'error',
                    message: 'Пользователь успешно удалён',
                    position: 'bottom-right'
                }
            )
        }
    };

    // Create Modal
    // const handleOpenCreate = () => {
    //     setIsCreateModalOpen(true);
    //   };
    
    //   // Функция закрытия модалки
    //   const handleCloseCreate = () => {
    //     setIsCreateModalOpen(false);
    //   };
    
      // Функция при успешном создании
    //   const handleCreateSuccess = () => {
    //     handleCloseCreate(); // Закрываем модалку
    //     // Можно добавить обновление данных таблицы
    //     // loadData(); если у вас есть такая функция
    //   };

    return (
        <>
        <GenericCrudTableV2<User>
            title="Управление сотрудниками"
            columns={userColumns}
            fetchData={fetchUsers}
            onEdit={handleEdit}
            // onDelete={handleDelete}
            // onCreate={handleOpenCreate}
            idField='user_id'
        />

        <GenericEditModal<User>
                isOpen={isEditModalOpen}
                onClose={handleCloseModal}
                item={editingUser}
                fields={userEditFields}
                onSubmit={handleEditSubmit}
                title="Редактирование пользователя"
            />
        </>
    );
}