import { AutoComplete, Col, DatePicker, Input, Row, Select } from "antd";
import { useEffect, useState } from "react";
import { FormattedMessage } from "umi";
import styles from '../index.styles.less';
import { getCompany } from "@/services/lotus/company";
import ReactDOMServer from 'react-dom/server'
import moment from "moment";
import { monthInYear } from "@/utils/consts";
import { DATE_FORMAT_MONTH } from "@/utils/format";

interface FilterBarProps {
  handleChangeFilter: (value: API.UserQueryParams) => void;
  valueFilter: API.UserQueryParams;
  checkAccess: ACCESS.Check;
  fetchDepartment: { value: string | undefined; label: string, companyName: string }[];
  fetchContract: { value: string | undefined; label: string, code: string }[];
  fetchUserOffToday: { id: string, username: string, reasonTitle: string }[];
  fetchDepartmentSearch: any;
  fetchUserName: { label: string, value: string }[];
  roles: { label: string, value: number, disc: string[] }[];
}

interface opitonProps {
  value: string;
  label: string;
}

const FilterBar = ({
  valueFilter,
  handleChangeFilter,
  checkAccess,
  fetchDepartment,
  fetchContract,
  fetchUserOffToday,
  fetchDepartmentSearch,
  fetchUserName,
  roles,
}: FilterBarProps) => {
  const [companies, setcompanies] = useState<API.Company[]>([])
  const dataDepartment = fetchDepartmentSearch?.data?.map((v: any) => ({ departmentCode: v?.code, companyCode: v?.company?.code, companyId: v?.company?.id }));
  const departments = new Array();
  if (dataDepartment && dataDepartment.length > 0) {
    for (const v of dataDepartment) {
      const department = departments.find(value => value?.value === v.departmentCode)
      if (department == null) {
        departments.push({
          key: `${v?.departmentCode}`,
          value: `${v?.departmentCode}`,
        });
      }
    }
  }

  useEffect(() => {
    const getData = async () => {
      const companies = await getCompany()
      setcompanies(companies?.data || [])
    };
    getData();
  }, [])

  const companyList = new Array();
  if (companies && companies.length > 0) {
    for (const v of companies) {
      const company = dataDepartment?.filter((value: any) => value?.companyId === v.id)
      if (company?.length)
        companyList.push({
          value: `${v?.code}`,
          key: `${v?.id}`,
        });
    }
  }

  const mapUserName = new Array();
  if (fetchUserName) {
    for (const user of fetchUserName) mapUserName.push({
      key: user.value,
      value: `${user.value}`,
    })
  }

  const noActive = <FormattedMessage
    id="pages.searchTable.updateForm.user.baned"
    defaultMessage="Bị khóa"
  />
  const isActive = <FormattedMessage
    id="pages.searchTable.updateForm.user.active"
    defaultMessage="Hoạt động"
  />
  const accountStatus: opitonProps[] = [
    { value: '0', label: ReactDOMServer.renderToString(noActive) },
    { value: '1', label: ReactDOMServer.renderToString(isActive) },
  ]

  const mapMonth: any[] = [];
  for (const month of monthInYear) {
    mapMonth.push({
      value: ReactDOMServer.renderToString(<FormattedMessage
        id={month?.id}
        defaultMessage={`Tháng ${month?.month}`}
      />),
      key: month?.month
    });
  }

  return (
    <Row className={styles.rowContainer}>
      <Row className={styles.oneRow}>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.user.companyNameLabel"
              defaultMessage="Tên công ty"
            />}:
          </div>
          <Select
            style={{ width: 210 }}
            options={companyList}
            allowClear
            onChange={(value, option) => {
              handleChangeFilter({ companyName: option?.key || '' })
            }}
          />
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.user.onusLabel"
              defaultMessage="Phòng ban"
            />}:
          </div>
          <Select
            style={{ width: 210 }}
            options={departments}
            allowClear
            showSearch
            onChange={(value, option) => {
              handleChangeFilter({ departmentId: option?.key || '' })
            }}
          />
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.user.fullNameLabel"
              defaultMessage="Họ và tên"
            />}:
          </div>
          <Input
            allowClear
            onChange={(value) =>
              handleChangeFilter({ fullname: value?.target?.value || '' }
              )}
            style={{ width: 210 }}>
          </Input>
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.user.usernameLabel"
              defaultMessage="UserName"
            />}:
          </div>
          <AutoComplete
            style={{ width: 210 }}
            options={mapUserName}
            allowClear
            showSearch
            onSelect={(value: any[], option: opitonProps) => {
              return handleChangeFilter({ username: option?.value || '' });
            }}
            onClear={()=> handleChangeFilter({ username: '' })}
            filterOption={true}
          />
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.user.statusLabel"
              defaultMessage="Trạng thái"
            />}:
          </div>
          <Select
            style={{ width: 210 }}
            options={accountStatus}
            allowClear
            showSearch
            onChange={(value, option) => {
              handleChangeFilter({ isActive: value || '' })
            }}
          />
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.user.roleLabel"
              defaultMessage="Quyền"
            />}:
          </div>
          <Select
            style={{ width: 210 }}
            options={roles}
            allowClear
            showSearch
            onChange={(value, option) => {
              handleChangeFilter({ role: option?.label || '' })
            }}
          />
        </Col>
        <Col className={styles.oneColumn}>
          <div>Email:</div>
          <Input
            allowClear
            onChange={(value) =>
              handleChangeFilter({ email: value?.target?.value || '' }
              )}
            style={{ width: 210 }}>
          </Input>
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.user.positionLabel"
              defaultMessage="Chức vụ"
            />}:
          </div>
          <Input
            allowClear
            onChange={(value) =>
              handleChangeFilter({ position: value?.target?.value || '' }
              )}
            style={{ width: 210 }}>
          </Input>
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.startWorkDay"
              defaultMessage="Day start work" />}:
          </div>
          <DatePicker
            style={{ width: 210 }}
            picker="month"
            onChange={(e) => {
              handleChangeFilter({ startWorkDay: moment(e).format(DATE_FORMAT_MONTH) || '' })
            }} />
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.user.birthdayLabel"
              defaultMessage="Birthday"
            />}:
          </div>
          <Select
            style={{ width: 210 }}
            options={mapMonth}
            allowClear
            showSearch
            onChange={(value, option) => {
              handleChangeFilter({ birthday: option?.key || '' })
            }}
          />
        </Col>
      </Row>
    </Row>
  );
};

export default FilterBar;