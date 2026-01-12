// components/admin/AdminNavigation.tsx
import styled from 'styled-components';
import { 
  BanknoteArrowDown,
  FileText, 
  Users, 
  Settings, 
  BarChart3,
  BookOpen,
  Building2
} from 'lucide-react';

const Nav = styled.nav`
  background: #2c3e50;
  color: white;
  padding: 0;
`;

const NavList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
`;

const NavItem = styled.li<{ active?: boolean }>`
  background: ${props => props.active ? '#34495e' : 'transparent'};
  border-bottom: 3px solid ${props => props.active ? '#3498db' : 'transparent'};
  cursor: pointer;
  
  &:hover {
    background: #34495e;
  }
`;

const NavButton = styled.button<{ active?: boolean }>`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 15px 20px;
  color: white;
  text-decoration: none;
  font-weight: 500;
  background: none;
  border: none;
  cursor: pointer;
  
  &:hover {
    color: #ecf0f1;
  }
`;

interface AdminNavigationProps {
  currentSection: string;
  onSectionChange: (section: string) => void;
}

export function AdminNavigation({ currentSection, onSectionChange }: AdminNavigationProps) {
  const navItems = [
    { id: 'expenses', label: 'Затраты', icon: BanknoteArrowDown },
    { id: 'companies', label: 'Предприятия', icon: Building2 },
    { id: 'employees', label: 'Сотрудники', icon: Users },
    { id: 'reports', label: 'Отчет', icon: FileText },
    // { id: 'statistics', label: 'Статистика', icon: BarChart3 },
    // { id: 'content', label: 'Контент', icon: BookOpen },
    // { id: 'settings', label: 'Настройки', icon: Settings },
  ];

  return (
    <Nav>
      <NavList>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentSection === item.id;
          
          return (
            <NavItem key={item.id} active={isActive}>
              <NavButton 
                onClick={() => onSectionChange(item.id)}
                active={isActive}
              >
                <Icon size={18} />
                {item.label}
              </NavButton>
            </NavItem>
          );
        })}
      </NavList>
    </Nav>
  );
}