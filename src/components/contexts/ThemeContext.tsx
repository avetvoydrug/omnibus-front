// contexts/ThemeContext.tsx

import React, { createContext, useContext, useState, useEffect } from 'react';
import { ThemeProvider } from 'styled-components';
import { Zap, Flame, Leaf, Waves, Sparkles, Moon, Sun } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type ThemeType = 'cyber' | 'volcano' | 'forest' | 'ocean' | 'light' | 'night';

export interface Theme {
  type: ThemeType;
  name: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    accent_secondary: string;
    background: string;
    card: string;
    text: string;
    text_label: string;
    gradient: string[];
    status: {
      success: string;
      failed: string;
      pending: string;
      aborted: string;
      new: string;
      info: string;
    }
  };
  icons: {
    primary: LucideIcon;
    secondary: LucideIcon;
  };
}


const themes: Record<ThemeType, Theme> = {
  cyber: {
    type: 'cyber',
    name: 'Cyber Noir',
    colors: {
      primary: '#00f5ff',
      secondary: '#ff00ff',
      accent: '#f5d062',
      accent_secondary: '#ff0066',
      background: 'linear-gradient(135deg, #0c0c0c 0%, #1a1a2e 50%, #16213e 100%)',
      card: 'rgba(255, 255, 255, 0.05)',
      text: '#ffffff',
      text_label: '#d0d0d0',
      gradient: ['#00f5ff', '#ff00ff', '#0099ff'],
      status: {
        success: '#01ff8d',
        failed: '#e93939',
        pending: '#f9f95d',
        aborted: '#e55b5b',
        new: '#4431ee',
        info: '#003cff',
      }
    },
    icons: {
      primary: Zap,
      secondary: Sparkles,
    }
  },
  volcano: {
    type: 'volcano',
    name: 'Volcanic Fire',
    colors: {
      primary: '#ff6b6b',
      secondary: '#f5d062',
      accent: '#ff4500',
      accent_secondary: '#ff0066',
      background: 'linear-gradient(135deg, #1a1a1a 0%, #2d1e1e 30%, #4a2525 70%, #2d1e1e 100%)',
      card: 'rgba(45, 30, 30, 0.7)',
      text: '#ffffff',
      text_label: '#d0d0d0',
      gradient: ['#ff6b6b', '#f5d062', '#ff4500'],
      status: {
        success: '#01ff8d',
        failed: '#e93939',
        pending: '#f9f95d',
        aborted: '#e55b5b',
        new: '#4431ee',
        info: '#003cff',
      }
    },
    icons: {
      primary: Flame,
      secondary: Sparkles,
    }
  },
  forest: {
    type: 'forest',
    name: 'Deep Forest',
    colors: {
      primary: '#4ecdc4',
      secondary: '#9dff00',
      accent: '#2d5a3c',
      accent_secondary: '#ff0066',
      background: 'linear-gradient(135deg, #0d1b1e 0%, #1e3c2a 50%, #2d5a3c 100%)',
      card: 'rgba(30, 60, 42, 0.7)',
      text: '#ffffff',
      text_label: '#d0d0d0',
      gradient: ['#4ecdc4', '#9dff00', '#2d5a3c'],
      status: {
        success: '#01ff8d',
        failed: '#e93939',
        pending: '#f9f95d',
        aborted: '#e55b5b',
        new: '#4431ee',
        info: '#003cff',
      }
    },
    icons: {
      primary: Leaf,
      secondary: Sparkles,
    }
  },
  ocean: {
    type: 'ocean',
    name: 'Ocean Abyss',
    colors: {
      primary: '#00f5ff',
      secondary: '#4ecdc4',
      accent: '#004e92',
      accent_secondary: '#ff0066',
      background: 'linear-gradient(135deg, #000428 0%, #004e92 100%)',
      card: 'rgba(0, 78, 146, 0.3)',
      text: '#ffffff',
      text_label: '#d0d0d0',
      gradient: ['#00f5ff', '#4ecdc4', '#004e92'],
      status: {
        success: '#01ff8d',
        failed: '#e93939',
        pending: '#f9f95d',
        aborted: '#e55b5b',
        new: '#4431ee',
        info: '#003cff',
      }
    },
    icons: {
      primary: Waves,
      secondary: Sparkles,
    }
  },
  light: {
    type: 'light',
    name: 'light',
    colors: {
      primary: '#2563eb',           // Чистый синий (профессиональный)
      secondary: '#059669',         // Зеленый как дополнительный
      accent: '#ea580c',            // Терракотовый оранжевый (теплый акцент)
      accent_secondary: '#dc2626',  // Красный для важных элементов
      background: '#ffffff',        // Чистый белый
      card: '#f8fafc',              // Едва заметный серый для карточек
      text: '#0f172a',              // Почти черный текст
      text_label: '#475569',        // Серый для второстепенного
      gradient: ['#2563eb', '#059669', '#ea580c'], // Синий-зеленый-оранжевый
      status: {
        success: '#059669',
        failed: '#dc2626',
        pending: '#d97706',
        aborted: '#6b7280',
        new: '#4f46e5',
        info: '#2563eb',
      }
    },
    icons: {
      primary: Sun,
      secondary: Sparkles,
    }
  },
  night: {
    type: 'night',
    name: 'night',
    colors: {
      primary: '#8b5cf6',           // Фиолетовый с уклоном в ночь
      secondary: '#3b82f6',         // Синий для баланса
      accent: '#10b981',            // Изумрудный как акцент
      accent_secondary: '#ec4899',  // Яркий розовый для важного
      background: '#0f172a',        // Очень темный сине-серый
      card: '#1e293b',              // Карточки чуть светлее фона
      text: '#f1f5f9',              // Светлый текст
      text_label: '#94a3b8',        // Серо-голубой для меток
      gradient: ['#8b5cf6', '#3b82f6', '#06b6d4'], // Фиолетово-сине-бирюзовый
      status: {
        success: '#10b981',
        failed: '#ef4444',
        pending: '#f59e0b',
        aborted: '#64748b',
        new: '#8b5cf6',
        info: '#3b82f6',
      }
    },
    icons: {
      primary: Moon,
      secondary: Sparkles,
    }
  },
};

interface ThemeContextType {
  theme: Theme;
  themeType: ThemeType;
  setTheme: (theme: ThemeType) => void;
  availableThemes: ThemeType[];
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProviderWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themeType, setThemeType] = useState<ThemeType>(() => {
    const saved = localStorage.getItem('theme');
    return (saved as ThemeType) || 'cyber';
  });

  useEffect(() => {
    localStorage.setItem('theme', themeType);
  }, [themeType]);

  const theme = themes[themeType];

  return (
    <ThemeContext.Provider value={{
      theme,
      themeType,
      setTheme: setThemeType,
      availableThemes: Object.keys(themes) as ThemeType[]
    }}>
      <ThemeProvider theme={theme}>
        {children}
      </ThemeProvider>
    </ThemeContext.Provider>
  );
};