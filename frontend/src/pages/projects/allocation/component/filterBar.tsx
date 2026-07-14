import { AllocationStatus } from '@/consts/allocation';
import { statusContract } from '@/consts/contract.history';
import BtnExport from '@/pages/allocation/management/components/ExportToExcel';
import { getCompany } from '@/services/lotus/company';
import { listDepartment as getListDepartment } from '@/services/lotus/departments';
import { listProject as getListProject } from '@/services/lotus/project';
import { SearchOutlined } from '@ant-design/icons';
import { Col, DatePicker, Input, Row, Select } from 'antd';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { FormattedMessage, useIntl } from 'umi';
const { Option } = Select;

interface FilterBarProps {
  handleChangeFilter: (value: API.UserAllocationParam) => void;
  valueFilter: API.UserAllocationParam;
}

interface OptionItem {
  label: string;
  value: string;
}

const FilterBar = ({ valueFilter, handleChangeFilter }: FilterBarProps) => {
  //data get from server
  const [listProject, setListProject] = useState<API.Project[]>([]);
  const [listDepartment, setListDepartment] = useState<API.Department[]>([]);
  const [listCompany, setListCompany] = useState<API.Company[]>([]);
  const [listDepartmentOption, setListDepartmentOption] = useState<OptionItem[]>([]);
  const [listProjectOption, setListProjectOption] = useState<OptionItem[]>([]);
  const intl = useIntl();

  useEffect(() => {
    Promise.all([getListDepartment(), getListProject(), getCompany()])
      .then((values) => {
        const [dataDepartment, dataProject, dataCompany] = values;

        setListProject(dataProject?.data || []);
        setListDepartment(dataDepartment?.data || []);
        setListCompany(dataCompany?.data || [])
      })
      .catch((err) => console.log(err));
  }, []);

  //function filter department,project options when change company
  const handleChangeCompany = (companyId: string) => {
    if (companyId === 'all') {
      const departmentOptions = listDepartment.map(department => ({ label: department.name || '', value: department.code || '' }));
      const arr: OptionItem[] = []
      for (const departmentOption of departmentOptions) {
        if (!arr.some(option => option.value === departmentOption.value)) {
          arr.push(departmentOption);
        }
      }
      setListDepartmentOption(arr)
    } else {
      const departmentOptions = listDepartment?.filter((department) => department?.companyId === companyId,);
      setListDepartmentOption(departmentOptions.map(department => ({ label: department.name || '', value: department.code || '' })));
    }
  };

  // fuction change projects option when department changed
  const handleChangeDepartment = (departmentCode: string) => {
    if (departmentCode === 'all') {
      const listProjectOptions = listProject.map((project => ({label: project.code || '', value: project.id || ''})));
      const arr: OptionItem[] = [];
      for (const projectOption of listProjectOptions) 
        if(!arr.some(option => option.value === projectOption.value)) arr.push(projectOption);
      setListProjectOption(arr);
    } else {
      const listProjectOptions = listProject.filter(project => project?.department?.code === departmentCode)
      setListProjectOption(listProjectOptions.map(project => ({label: project.code || '', value: project.id || ''})));
    }
  }

  const getStatusContract = (status: string) => {
    return intl.formatMessage({
        id: `pages.report.resource.contractType.${status}`,
        defaultMessage: `${status}`,
      })
  }

  useEffect(() => {
    handleChangeCompany(valueFilter.company || 'all');
    handleChangeDepartment(valueFilter.department || 'all');
  }, [valueFilter.company, listDepartment, valueFilter.department, listProject, valueFilter.project]);

  return (
    <Row
      gutter={[{ sm: 20 }, { sm: 10 }]}
      style={{
        marginBottom: '10px',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        alignItems: 'flex-end',
      }}>
      <Row
        gutter={[{ sm: 20 }, { sm: 10 }]}
        style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', margin: 0 }}>
        <Col>
          <div style={{ marginRight: 5 }}>
            {<FormattedMessage id="pages.report.allocate.status" defaultMessage="Trạng thái" />}:
          </div>
          <Select
            value={valueFilter.status}
            onChange={(value) => handleChangeFilter({ status: value, current: 1 })}
            style={{ minWidth: 150 }}>
            <Option value={AllocationStatus.All}>
              All
            </Option>
            <Option value={AllocationStatus.UNALLOCATION}>
              {
                <FormattedMessage
                  id="pages.report.allocate.unallocation"
                  defaultMessage="unallocation"
                />
              }
            </Option>
            <Option value={AllocationStatus.UNBILL}>
              {<FormattedMessage id="pages.report.allocate.unbill" defaultMessage="UnBillable" />}
            </Option>

          </Select>
        </Col>
        <Col>
          <div style={{ marginRight: 5 }}>
            {<FormattedMessage id="pages.report.resource.company" defaultMessage="Công ty" />}:
          </div>

          <Select
            style={{ minWidth: 150 }}
            value={valueFilter.company}
            onChange={(company) => handleChangeFilter({ company: company, current: 1 })}>
            <Option value={''}>All</Option>
            {listCompany.map((company) => (
              <Option key={company?.id} value={company?.id}>
                {company?.name}
              </Option>
            ))}
          </Select>
        </Col>

        <Col>
          <div style={{ marginRight: 5 }}>
            {<FormattedMessage id="pages.report.resource.department" defaultMessage="Phòng ban" />}:
          </div>

          <Select
            style={{ minWidth: 150 }}
            value={valueFilter.department || ''}
            onChange={(department) => handleChangeFilter({ department: department, current: 1 })}>
            <Option value={''}>All</Option>
            {listDepartmentOption.map((department) => (
              <Option key={department?.value} value={department?.value}>
                {department?.label}
              </Option>
            ))}
          </Select>
        </Col>

        <Col>
          <div style={{ marginRight: 5 }}>
            {<FormattedMessage id="pages.report.resource.project" defaultMessage="Dự án" />}:
          </div>

          <Select
            style={{ minWidth: 150 }}
            showSearch
            filterOption={(input, option) => {
              return !!option?.children
                ?.toString()
                ?.toLocaleLowerCase()
                ?.includes(input.toLocaleLowerCase());
            }}
            value={valueFilter.project || ''}
            onChange={(v) => handleChangeFilter({ project: v, current: 1 })}>
            <Option value={''}>All</Option>
            {listProjectOption.map((project) => (
              <Option key={project?.value} value={project?.value}>
                {project?.label}
              </Option>
            ))}
          </Select>
        </Col>

        <Col>
          <div style={{ marginRight: 5 }}>
            {
              <FormattedMessage
                id="pages.report.resource.period"
                defaultMessage="Khoảng thời gian"
              />
            }
            :
          </div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <DatePicker
              defaultValue={moment(valueFilter.month)}
              picker={'month'}
              onChange={(value) => {
                if (value) handleChangeFilter({ month: value.format('YYYY-MM'), current: 1 });
              }}
            />
          </div>
        </Col>
        <Col>
          <div style={{ marginRight: 5 }}>
            {<FormattedMessage id="pages.report.allocate.username" defaultMessage="Account" />}:
          </div>
          <Input
            suffix={<SearchOutlined />}
            onPressEnter={(e) => {
              const target = e.target as HTMLInputElement
              handleChangeFilter({ username: target.value || undefined, current: 1 });
            }}
          />
        </Col>
        <Col>
          <div style={{ marginRight: 5 }}>
            {<FormattedMessage id="pages.report.resource.contractType" defaultMessage="Loại nhân viên" />}:
          </div>

          <Select
            style={{ minWidth: 180 }}
            value={valueFilter.contractType}
            onChange={(contractType) => handleChangeFilter({ contractType: contractType, current: 1 })}>
            <Option value={''}>All</Option>
            {statusContract.map((contract) => (
              <Option key={contract?.value} value={contract?.value}>
                {getStatusContract(contract?.label)}
              </Option>
            ))}
          </Select>
        </Col>
      </Row>
      {valueFilter.viewMode === 'overview' && (
        <Col>
          <BtnExport date={`${valueFilter.month}`} contractType={`${valueFilter.contractType}`} text="Export" />
        </Col>
      )}
    </Row>
  );
};

export default FilterBar;
