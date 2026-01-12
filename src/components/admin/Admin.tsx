// pages/Admin.tsx
import { useState } from 'react';
import styled from 'styled-components';
import { AdminNavigation } from './adminNavigation';
import { ExpensesSection } from './sections/Expense/ExpensesSection';
import { EmployeesSection } from './sections/Users/UserSection';
// import { StatisticsSection } from '../components/admin/sections/StatisticsSection';
import Navigation from '../Navigation/Navi';
import { PageContainer } from '../../helpers/styles/base';
import { CompaniesSection } from './sections/Companies/CompaniesSection';
import { ReportsSection } from './sections/Reports/ReportsSection';
import { ThemeSwitcher } from '../ThemeSwitcher/ThemeSwitcher';

const AdminContent = styled.div`
  padding: 40px;
  background: ${props => props.theme.colors.card};
  display: flex;
  justify-content: center;
  border-radius: 8px;
  margin-top: 20px;
`;

const WelcomeMessage = styled.div`
  text-align: center;
  padding: 40px;
  color: ${props => props.theme.colors.text};
  
  h2 {
    margin-bottom: 10px;
  }
`;

export default function AdminPage() {
  const [currentSection, setCurrentSection] = useState<string>('');

  const renderSection = () => {
    switch (currentSection) {
      case 'expenses':
        return <ExpensesSection />;
      case 'companies':
        return <CompaniesSection />;
      case 'employees':
        return <EmployeesSection />;
      case 'reports':
        return <ReportsSection />;
      // case 'statistics':
      //   return <div>Раздел статистики</div>;
      //   // return <StatisticsSection />;
      // case 'content':
      //   return <div>Раздел контента</div>;
      // case 'settings':
      //   return <div>Настройки системы</div>;
      default:
        return (
          <WelcomeMessage>
            <h2>Добро пожаловать в систему ОМНИБУС!</h2>
            <p>Выберите раздел в панели сверху для начала работы</p>
          </WelcomeMessage>
        );
    }
  };

  return (
    <>
      <Navigation/>
      <ThemeSwitcher/>
      <PageContainer>
        <AdminNavigation 
          currentSection={currentSection}
          onSectionChange={setCurrentSection}
        />
        
        <AdminContent>
          {renderSection()}
        </AdminContent>
      </PageContainer>
    </>
  );
}