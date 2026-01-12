// components/admin/GenericCrudTable.tsx
import { useState, useEffect, useCallback } from 'react';
import styled from 'styled-components';
import { 
    Plus,
    Edit,
    Trash2,
    // Search,
    // Filter,
    // BoxSelect,
    RefreshCw,
    ArrowDownToLine,
    ArrowUpToLine
} from 'lucide-react';

import type { ColumnDefinition, Pagination, FilterParams } from '../admin_types';

const TableContainer = styled.div`
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const TableHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  gap: 15px;
  flex-wrap: wrap;
`;

const Title = styled.h2`
  margin: 0;
  font-size: 24px;
`;

const Controls = styled.div`
  display: flex;
  gap: 10px;
  margin-left: auto;
  flex-wrap: wrap;
`;

const SearchInput = styled.input`
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  min-width: 200px;
`;

// const FilterSelect = styled.select`
//   padding: 8px 12px;
//   border: 1px solid #ddd;
//   border-radius: 4px;
// `;

const Button = styled.button<{ variant?: 'primary' | 'secondary' }>`
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 5px;
  background: ${props => props.variant === 'primary' ? '#007bff' : '#6c757d'};
  color: white;
  
  &:hover {
    opacity: 0.9;
  }
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

const TableHead = styled.thead`
  background: #f8f9fa;
`;

const TableRow = styled.tr`
  &:nth-child(even) {
    background: #f8f9fa;
  }
  
  &:hover {
    background: #e9ecef;
  }
`;

const TableHeaderCell = styled.th<{ sortable?: boolean }>`
    color: ${props => props.theme.colors.background};
    padding: 12px;
    text-align: left;
    cursor: ${props => props.sortable ? 'pointer' : 'default'};
    user-select: none;
    
    &:hover {
        background: ${props => props.sortable ? '#e9ecef' : 'none'};
    }
`;

const TableCell = styled.td`
    color: #6c757d;
    padding: 12px;
    border-bottom: 1px solid #dee2e6;
`;

const SortIcon = styled.span`
    color: #6c757d;
    margin-left: 5px;
`;

const Pagination = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 20px;
    padding: 10px 0;
`;

const PageInfo = styled.span`
  color: #6c757d;
`;

const PageButtons = styled.div`
  display: flex;
  gap: 5px;
`;

const PageButton = styled.button<{ active?: boolean }>`
  padding: 5px 10px;
  border: 1px solid #ddd;
  background: ${props => props.active ? '#007bff' : 'white'};
  color: ${props => props.active ? 'white' : '#333'};
  cursor: pointer;
  border-radius: 3px;
  
  &:hover {
    background: ${props => props.active ? '#0056b3' : '#f8f9fa'};
  }
`;

interface GenericCrudTableProps<T> {
    title: string;
    columns: ColumnDefinition<T>[];
    fetchData: (params: FilterParams) => Promise<{ data: T[]; pagination: Pagination }>;
    onEdit?: (item: T) => void;
    onDelete?: (item: T) => void;
    onCreate?: () => void;
    idField: keyof T;
    enableFilters?: boolean;
}

export function GenericCrudTable<T>({
    title,
    columns,
    fetchData,
    onEdit,
    onDelete,
    onCreate,
    idField = 'id' as keyof T,
    enableFilters = true,
}: GenericCrudTableProps<T>) {
    const [data, setData] = useState<T[]>([]);
    const [loading, setLoading] = useState(false);
    const [pagination, setPagination] = useState<Pagination>({
        page: 1,
        limit: 3,
        total: 0
    });
    const [sort, setSort] = useState<'asc' | 'desc'>('desc');
    // const [sort, setSort] = useState<SortOption | null>(null);
    const [search, setSearch] = useState('');
    // const [filters, setFilters] = useState<FilterOption[]>([]);

    const loadData = useCallback(async () => {
        setLoading(true);
        let offsetRatio: number = pagination.page
        if (pagination.page > 1) {
            offsetRatio = pagination.page - 1;
        }
        let offset: number = (offsetRatio) * pagination.limit
        if (pagination.page == 1) {
            offset = 0;
        }
        console.log(`currentOffset=${offset}; limit=${pagination.limit}; sort=${sort}`)
        try {
            const result = await fetchData({
                offset: offset,
                limit: pagination.limit,
                sort: sort,
            });

            setData(result.data || []);
            
            // Защищаемся от undefined pagination
            console.log(`Data set len=${result.data.length}`)

            setPagination(result.pagination);
            console.log(`Pagination set`)
            
            } 
            catch (error) {
                console.error('Error loading data:', error);
                setData([]);
                setPagination(prev => ({ ...prev, total: 0 }));
            } 
            finally {
                setLoading(false);
            }
        },[pagination.page, pagination.limit, sort, fetchData]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleSort = (sort: 'asc' | 'desc') => {
        if (sort === 'asc') {
            setSort('desc')
        }
        else {
            setSort('asc')
        }
    };

    const handlePageChange = (page: number) => {
        setPagination(prev => ({ ...prev, page }));
    };

    const handleLimitChange = (limit: number) => {
        setPagination(prev => ({ ...prev, limit: limit, page: 1 }));
    };

    const handleDelete = (item: T) => {
        if (onDelete){
            onDelete(item);
            setTimeout(loadData, 500);
        }
    }

    return (
        <TableContainer>
        <TableHeader>
            <Title>{title}</Title>
            
            <Controls>
            {enableFilters &&
                <>
                <SearchInput
                    placeholder="Поиск..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <select 
                    value={pagination.limit}
                    onChange={(e) => handleLimitChange(Number(e.target.value))}
                    style={{ width: '80px' }}
                >
                    <option value={1}>1</option>
                    <option value={3}>3</option>
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                </select>
                </>
            }
            <Button onClick={loadData} disabled={loading}>
                <RefreshCw size={16} />
                {loading ? 'Загрузка...' : 'Обновить'}
            </Button>
            
            {onCreate && (
                <Button variant="primary" onClick={onCreate}>
                <Plus size={16} />
                Создать
                </Button>
            )}
            </Controls>
        </TableHeader>

        <Table>
            <TableHead>
            <TableRow>
                {columns.map((column) => (
                <TableHeaderCell
                    key={column.key as string}
                    sortable={column.sortable}
                    onClick={() => column.sortable && handleSort(sort)}
                >
                    {column.title}
                    {column.sortable && (<SortIcon>
                        {sort === 'asc' ? <ArrowUpToLine size={14} color={'green'} /> : <ArrowDownToLine size={14} color={'green'} />}
                    </SortIcon>)}
                </TableHeaderCell>
                ))}
                {(onEdit || onDelete) && <TableHeaderCell>Действия</TableHeaderCell>}
            </TableRow>
            </TableHead>
            
            <tbody>
            {data.map((item) => (
                <TableRow key={String(item[idField])}>
                {columns.map((column) => (
                    <TableCell key={column.key as string}>
                    {column.render 
                        ? column.render(item[column.key], item)
                        : String(item[column.key] || '')
                    }
                    </TableCell>
                ))}
                
                {(onEdit || onDelete) && (
                    <TableCell>
                    <Controls>
                        {onEdit && (
                        <Button 
                            variant="secondary" 
                            onClick={() => onEdit(item)}
                            title="Редактировать"
                        >
                            <Edit size={14} />
                        </Button>
                        )}
                        {onDelete && (
                        <Button 
                            variant="secondary" 
                            onClick={() => handleDelete(item)}
                            title="Удалить"
                        >
                            <Trash2 size={14} />
                        </Button>
                        )}
                    </Controls>
                    </TableCell>
                )}
                </TableRow>
            ))}
            </tbody>
        </Table>
        {enableFilters &&
            <Pagination>
                <PageInfo>
                Показано {data.length} из {pagination.total}
                </PageInfo>
                
                <PageButtons>
                {Array.from({ 
                    length: Math.max(1, Math.ceil(pagination.total / pagination.limit)) 
                }, (_, i) => i + 1)
                    .slice(Math.max(0, pagination.page - 3), pagination.page + 2)
                    .map((page) => (
                    <PageButton
                        key={page}
                        active={page === pagination.page}
                        onClick={() => handlePageChange(page)}
                    >
                        {page}
                    </PageButton>
                    ))
                }
                </PageButtons>
            </Pagination>
        }
        </TableContainer>
    );
}