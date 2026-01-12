// pages/admin/PostsPage.tsx
import { GenericCrudTableV2 } from '../../general/GenericCrudTableV2';
import api from '../../../../ts/api';
import type { FilterParams } from '../../admin_types';


// ###configs###
import type { Report } from './ReportsConfigs';
import {  reportsColumns } from './ReportsConfigs';


interface ReportsResponse {
    reports: Report[];
    count: number;
    pagination: FilterParams;
}

export function ReportsSection() {

    // ###GET_FUNC###
    const fetchReports = async (params: FilterParams) => {
        try {
            const response = await api.get<ReportsResponse>('/v1/admin/omnibus/report', { params });
            
            // Гарантируем правильную структуру ответа
            const offset = response.data.pagination.offset
            const limit = response.data.pagination.limit
            let page = Math.round(offset / limit) + 1
            if (offset == 0) {
                page = 1;
            }
            console.log(`response.status=${response.status}; offset=${offset}; limit=${limit}; page=${page}`)
            return {
                data: response.data?.reports || [],
                pagination: {
                    page: page,
                    limit: limit,
                    total: response.data.count
                }
            };
        } 
        catch (error) {
            console.error('Error fetching report:', error);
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

    
    return (
        <>
        <GenericCrudTableV2<Report>
            title="План | Факт отчет"
            columns={reportsColumns}
            fetchData={fetchReports}
            onDelete={undefined}
            onCreate={undefined}
            idField='company_name'
            enableFilters={false}
        />

        </>
    );
}