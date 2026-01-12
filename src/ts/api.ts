import axios, {AxiosError} from "axios";
import type { InternalAxiosRequestConfig } from "axios";

const API_URL = import.meta.env.VITE_API_URL;
// console.log('API_URL:', API_URL); // Должно быть "/api/"
// Создаём экземпляр axios
const api = axios.create({
    baseURL: API_URL,
    withCredentials: true, // Важно для отправки кук
});

// Переменная для избежания множественных запросов на обновление токена
let isRefreshing = false;

interface QueuedRequest {
    resolve: (value?: unknown) => void;
    reject: (reason?: any) => void;
}
interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
    _retry?: boolean;
}
  
let failedRequestsQueue: QueuedRequest[] = [];

// Request Interceptor (можно добавить заголовок с access-токеном, если он не в куках)
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    return config;
});

// Response Interceptor
api.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const originalRequest = error.config as CustomAxiosRequestConfig;
        // Если ошибка 401 и это не запрос на /auth/refresh
        if (error.response?.status === 401 && !originalRequest._retry) {
            if (isRefreshing) {
                // Если уже обновляем токен, ставим запрос в очередь
                return new Promise((resolve, reject) => {
                failedRequestsQueue.push({ resolve, reject });
                })
                .then(() => api(originalRequest))
                .catch((err) => Promise.reject(err));
            }

            originalRequest._retry = true;
            isRefreshing = true;

            try {
                // Пытаемся обновить токен
                await axios.post(
                    `${API_URL}auth/refresh`,
                    {},
                    { withCredentials: true } // Куки с refresh-токеном отправятся автоматически
                );

                // Повторяем исходный запрос
                isRefreshing = false;
                processQueue(null);
                return api(originalRequest);
            } 
            catch (refreshError) {
                // Если refresh не удался — logout
                isRefreshing = false;
                processQueue(refreshError instanceof Error ? refreshError : new Error(String(refreshError)));
                
                console.log("logout");
                
                return Promise.reject(refreshError);
            }
        }
        else {
            console.log(error.response)
        }

        return Promise.reject(error);
    }
);

// Обработка очереди запросов
function processQueue(error: Error | null): void {
    failedRequestsQueue.forEach((prom) => {
        if (error) prom.reject(error);
        else prom.resolve();
    });
    failedRequestsQueue = [];
}

export default api;