// contexts/NotificationContext.tsx
import React, { createContext, useContext, useState } from 'react';
import styled, { keyframes } from 'styled-components';

export type NotificationType = 'success' | 'error' | 'warning' | 'info';
export type NotificationPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top-center' | 'bottom-center';

interface Notification {
    id: string;
    type: NotificationType;
    message: string;
    duration?: number;
    position?: NotificationPosition;
}

interface NotificationContextType {
    showNotification: (notification: Omit<Notification, 'id'>) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

// Анимации для уведомлений
const slideInRight = keyframes`
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
`;

const slideInLeft = keyframes`
    from { transform: translateX(-100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
`;

const slideInBottom = keyframes`
    from { transform: translateY(100%); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
`;

const slideInTop = keyframes`
    from { transform: translateY(-100%); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
`;

const fadeIn = keyframes`
    from { opacity: 0; }
    to { opacity: 1; }
`;

// Стили для уведомлений
const NotificationContainer = styled.div<{ $position: NotificationPosition }>`
    position: fixed;
    ${props => {
        switch (props.$position) {
        case 'top-left': return 'top: 20px; left: 20px;';
        case 'top-right': return 'top: 20px; right: 20px;';
        case 'bottom-left': return 'bottom: 20px; left: 20px;';
        case 'bottom-right': return 'bottom: 20px; right: 20px;';
        case 'top-center': return 'top: 20px; left: 50%; transform: translateX(-50%);';
        case 'bottom-center': return 'bottom: 20px; left: 50%; transform: translateX(-50%);';
        default: return 'top: 20px; right: 20px;';
        }
    }}
    z-index: 10000;
    display: flex;
    flex-direction: column;
    gap: 10px;
`;

const NotificationItem = styled.div<{ $type: NotificationType; $position: NotificationPosition }>`
    padding: 15px 20px;
    border-radius: 12px;
    color: white;
    font-weight: 600;
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.3);
    backdrop-filter: blur(10px);
    border: 1px solid;
    min-width: 300px;
    max-width: 400px;
    animation: ${props => {
        switch (props.$position) {
        case 'top-right': return slideInRight;
        case 'top-left': return slideInLeft;
        case 'bottom-right': 
        case 'bottom-center': return slideInBottom;
        case 'top-center': return slideInTop;
        default: return fadeIn;
        }
    }} 0.3s ease-out;

    background: ${props => {
        switch (props.$type) {
        case 'success': return 'linear-gradient(135deg, #4ECDC4, #44A08D)';
        case 'error': return 'linear-gradient(135deg, #ff6b6b, #c44569)';
        case 'warning': return 'linear-gradient(135deg, #f5d062, #e67e22)';
        case 'info': return 'linear-gradient(135deg, #74b9ff, #0984e3)';
        default: return 'linear-gradient(135deg, #74b9ff, #0984e3)';
        }
    }};

    border-color: ${props => {
        switch (props.$type) {
        case 'success': return '#4ECDC4';
        case 'error': return '#ff6b6b';
        case 'warning': return '#f5d062';
        case 'info': return '#74b9ff';
        default: return '#74b9ff';
        }
    }};
`;

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
};

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [notifications, setNotifications] = useState<Notification[]>([]);

    const showNotification = (notification: Omit<Notification, 'id'>) => {
        const id = Math.random().toString(36).substr(2, 9);
        const newNotification = { ...notification, id };
        
        setNotifications(prev => [...prev, newNotification]);

        setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== id));
        }, notification.duration || 5000);
    };

    const groupedNotifications = notifications.reduce((acc, notification) => {
        const position = notification.position || 'top-right';
        if (!acc[position]) acc[position] = [];
        acc[position].push(notification);
        return acc;
    }, {} as Record<NotificationPosition, Notification[]>);

    return (
        <NotificationContext.Provider value={{ showNotification }}>
        {children}
        {Object.entries(groupedNotifications).map(([position, notifs]) => (
            <NotificationContainer key={position} $position={position as NotificationPosition}>
            {notifs.map(notification => (
                <NotificationItem
                key={notification.id}
                $type={notification.type}
                $position={notification.position || 'top-right'}
                >
                {notification.message}
                </NotificationItem>
            ))}
            </NotificationContainer>
        ))}
        </NotificationContext.Provider>
    );
};