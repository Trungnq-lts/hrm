
import { Card } from 'antd';
import React, {  useState } from 'react';
import { employeeReportsTabs } from '@/utils/consts';
import EmployeeReportsTab from './EmployeeReportsTab';
import EmployeeStatisticalTab from './EmployeeStatisticalTab';


const CustomTab: React.FC = () => {
  const [activeTab, setActiveTab] = useState('tab1');

  const contentList: Record<string, React.ReactNode> = {
    tab1: <EmployeeStatisticalTab />,
    tab2: <EmployeeReportsTab />,
  };
  return (
    <Card
      style={{ width: '400' }}
      tabList={employeeReportsTabs}
      activeTabKey={activeTab}
      onTabChange={(key) => {
        setActiveTab(key)
      }}
      >
        {contentList[activeTab]}
    </Card>
  );
};

export default CustomTab;
