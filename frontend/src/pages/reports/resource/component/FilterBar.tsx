import { reportTypeTable } from '@/consts/report';
import { getCompany } from '@/services/lotus/company';
import { listDepartment as getListDepartment } from '@/services/lotus/departments';
import { listProject as getListProject } from '@/services/lotus/project';
import { Col, DatePicker, Row, Select } from 'antd';
import { useEffect, useMemo, useState } from 'react';
import { FormattedMessage } from 'umi';
import { ValueFilter } from '..';
import BtnExport from './ExportToExcel';
const { Option } = Select;

const COMPANY_DEFAULT = "LTS";
interface FilterBarProps {
  handleChangeFilter: (value: ValueFilter) => void;
  valueFilter: ValueFilter;
  data: API.ResourceResponse[];
}

interface OptionItem {
  label: string;
  value: string;
}
const FilterBar = ({ valueFilter, handleChangeFilter, data }: FilterBarProps) => {
  //data option[] of tag select
  const [listCompany, setListCompany] = useState<OptionItem[]>([]);
  const [listDepartmentOption, setListDepartmentOption] = useState<OptionItem[]>([]);

  //data get from server
  const [listProject, setListProject] = useState<API.Project[]>([]);
  const [listDepartment, setListDepartment] = useState<API.Department[]>([]);
  useEffect(() => {
    Promise.all([getCompany(), getListDepartment(), getListProject()])
      .then((values) => {
        const [dataCompany, dataDepartment, dataProject] = values;
        if (dataCompany?.data) {
          setListCompany(
            dataCompany?.data?.map((company: API.Company) => {
              if (company?.name === COMPANY_DEFAULT) {
                handleChangeFilter({ company: company?.id })
              }
              return {
                label: company?.name || '',
                value: company?.id || '',
              }

            }),
          );
        }
        setListProject(dataProject?.data || []);
        setListDepartment(dataDepartment?.data || []);
      })
      .catch((err) => console.log(err))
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

  useEffect(() => {
    handleChangeCompany(valueFilter.company || 'all');
  }, [valueFilter.company, listDepartment]);

  const isVisibleDetail = useMemo(() => {
    if (valueFilter.type === reportTypeTable.department) return valueFilter.company !== 'all' && valueFilter.department !== 'all' && valueFilter.periodType === 'year';
    return valueFilter.project !== 'all' && valueFilter.periodType === 'year'
  }, [valueFilter.company, valueFilter.department, valueFilter.periodType,valueFilter.project,valueFilter.type])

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
        style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', margin: 0 }}>
        <Col>
          <div style={{ marginRight: 5 }}>
            {<FormattedMessage id="pages.report.resource.viewMode" defaultMessage="Chế độ xem" />}:
          </div>
          <Select
            style={{ minWidth: 150 }}
            value={valueFilter.type}
            onChange={(value) =>
              handleChangeFilter({ type: value, project: 'all', viewDetail: null })
            }>
            <Option value="department">
              {
                <FormattedMessage
                  id="pages.report.resource.department"
                  defaultMessage="Phòng ban"
                />
              }
            </Option>
            <Option value="project">
              {<FormattedMessage id="pages.report.resource.project" defaultMessage="Dự án" />}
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
            onChange={(value) => handleChangeFilter({ company: value, viewDetail: null })}>
            <Option value={'all'}>All</Option>
            {listCompany.map((company) => (
              <Option key={company.value} value={company.value}>
                {company.label}
              </Option>
            ))}
          </Select>
        </Col>
        <Col>
          <div style={{ marginRight: 5 }}>
            {
              <FormattedMessage
                id="pages.report.resource.department"
                defaultMessage="Phòng ban"
              />
            }
            :
          </div>
          <Select
            style={{ minWidth: 150 }}
            value={valueFilter.department}
            onChange={(department) => {
              if (department !== 'all')
                handleChangeFilter({ department: department })
              else
                handleChangeFilter({ department: department, viewDetail: null })
            }}>
            <Option value={'all'}>All</Option>
            {listDepartmentOption.map((department, index) => (
              <Option key={index} value={department?.value}>
                {department?.label}
              </Option>
            ))}
          </Select>
        </Col>
        {valueFilter.type === reportTypeTable.project && <Col>
          <div style={{ marginRight: 5 }}>
            {<FormattedMessage id="pages.report.resource.project" defaultMessage="Dự án" />}:
          </div>

          <Select
            style={{ minWidth: 150 }}
            showSearch
            value={valueFilter.project}
            filterOption={(input, option) => {
              return !!option?.children
                ?.toString()
                ?.toLocaleLowerCase()
                ?.includes(input.toLocaleLowerCase());
            }}
            onChange={(v) => handleChangeFilter({ project: v })}>
            <Option value={'all'}>All</Option>
            {listProject.map((project) => (
              <Option key={project?.id} value={project?.id}>
                {project?.code}
              </Option>
            ))}
          </Select>
        </Col>}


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
            <Select
              style={{ marginRight: 5, minWidth: 150 }}
              value={valueFilter.periodType}
              onChange={(value) => handleChangeFilter({ periodType: value, viewDetail: null })}>
              <Option value="month">
                <FormattedMessage id="pages.report.resource.month" defaultMessage="Theo tháng" />
              </Option>
              <Option value="year">
                <FormattedMessage id="pages.report.resource.year" defaultMessage="Theo năm" />
              </Option>
            </Select>
            <DatePicker
              defaultValue={valueFilter.period}
              picker={valueFilter.periodType}
              onChange={(value) => {
                if (value) handleChangeFilter({ period: value });
              }}
            />
          </div>
        </Col>

        {isVisibleDetail &&
          <Col style={{ alignItems: 'flex-end' }}>
            <div style={{ marginRight: 5 }}>
              {<FormattedMessage id="pages.report.allocate.viewDetail" defaultMessage="Xem chi tiết" />}:
            </div>
            <Select
              style={{ marginRight: 5, minWidth: 150 }}
              value={valueFilter.viewDetail}
              onChange={(value) => handleChangeFilter({ viewDetail: value })}>
              <Option value={null}>
                <FormattedMessage id=" pages.report.allocate.viewDetail.default" defaultMessage="Mặc định" />
              </Option>
              <Option value="quarter">
                <FormattedMessage id="pages.report.allocate.viewDetail.quarter" defaultMessage="Theo quý" />
              </Option>
              <Option value="month">
                <FormattedMessage id="pages.report.allocate.viewDetail.month" defaultMessage="Theo tháng" />
              </Option>
              <Option value="week">
                <FormattedMessage id="pages.report.allocate.viewDetail.week" defaultMessage="Theo tuần" />
              </Option>
            </Select>
          </Col>}
      </Row>
      <Col>
        <BtnExport date={valueFilter.period?.format('DD-MM-YY') || ''} text="Export" data={data} valueFilter={valueFilter} />
      </Col>
    </Row>
  );
};

export default FilterBar;
