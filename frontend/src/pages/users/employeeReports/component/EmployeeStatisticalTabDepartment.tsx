import { userInDepartmentReport } from '@/services/lotus/user';
import ProTable from '@ant-design/pro-table';
import { ReactElement, memo, useRef, useState } from 'react';
import { departmentReportConfigColumns } from '../departmentReportColumn';
import { ActionType } from '@ant-design/pro-components';
import { PAGE_SIZE } from '@/utils/consts';
import PagingTotal from '../../components/PagingTotal';
import { Row, Table } from 'antd';
import { FormattedMessage } from 'umi';
import styles from './styles.less';

const EmployeeStatisticalTabDepartment = (): ReactElement => {
  const actionRef = useRef<ActionType>();
  const columns = departmentReportConfigColumns();
  const [totalPerson, setTotalPerson] = useState({
    totalPersonnel: 0,
    totalRatio: 100,
  });

  const fetchDataApi = async () => {
    let data = await userInDepartmentReport();
    const totalPersonnel = data?.reduce((a, b) => {
      return a + b?.count;
    }, 0);
    setTotalPerson({ ...totalPerson, totalPersonnel });
    return { data };
  };
  return (
    <Row style={{ borderTop: '1px solid #f2f2f2', paddingTop: '20px' }}>
      <h2 className={styles.chartTitle} style={{ paddingLeft: '30px' }}>
        <FormattedMessage
          id="pages.user.employee.table.reportByDepartment.name"
          defaultMessage="Tỉ lệ nhân sự"
        />
      </h2>
      <ProTable<API.UserInDepartmentReport>
        style={{ width: '100%' }}
        debounceTime={300}
        actionRef={actionRef}
        pagination={{
          showSizeChanger: true,
          pageSize: PAGE_SIZE,
          showTotal: (total, [rangeStart, rangeEnd]) => (
            <PagingTotal rangeStart={rangeStart} rangeEnd={rangeEnd} total={total} />
          ),
        }}
        rowKey="id"
        search={false}
        options={{
          density: false,
          reload: false,
        }}
        request={(param) => {
          return fetchDataApi();
        }}
        columns={columns}
        summary={() => (
          <Table.Summary.Row style={{background: "#f6f6f6"}}>
            <Table.Summary.Cell>
              <p style={{ color: 'red' }}>Total</p>
            </Table.Summary.Cell>
            <Table.Summary.Cell>
              <p style={{ color: 'red' }}>{totalPerson.totalPersonnel}</p>
            </Table.Summary.Cell>
            <Table.Summary.Cell>
              <p style={{ color: 'red' }}>{totalPerson.totalRatio}</p>
            </Table.Summary.Cell>
          </Table.Summary.Row>
        )}
      />
    </Row>
  );
};

export default memo(EmployeeStatisticalTabDepartment);
