import { Col, DatePicker, Input, Row, Select } from "antd";
import { FormattedMessage } from "umi";
import styles from './index.style.less';
import moment from "moment";
import { DATE_FORMAT_MONTH } from "@/utils/format";

interface FilterBarProps {
  handleChangeFilter: (value: API.TimekeepingQueryParams) => void;
  fetchDepartment: API.Department[];
  listCompanies: API.Company[];
}

const FilterBar = ({
  handleChangeFilter,
  fetchDepartment,
  listCompanies,
}: FilterBarProps) => {

  const departmentMap: any[] = [];
  if (fetchDepartment && fetchDepartment.length > 0) {
    for (const v of fetchDepartment) {
      const listDepartment = departmentMap.filter(department => department?.value === v?.code);
      if(listDepartment?.length === 0) departmentMap.push({ value: v?.code, key: v?.code });
    }
  }
  
  const companyMap: any[] = [];
  if(listCompanies && listCompanies.length > 0){
    for (const c of listCompanies) {
      companyMap.push({ value: `${c?.name}`, key: c?.code})
    }
  }

  return (
    <Row className={styles.rowContainer}>
      <Row className={styles.oneRow}>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.timekeeping.account"
              defaultMessage="Tên đăng nhập"
            />}:
          </div>
          <Input 
            allowClear
            onChange={(event) =>
              handleChangeFilter({ username: event?.target?.value }
              )}
            style={{ width: 200 }}>
          </Input>
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.department.table.nameCompany"
              defaultMessage="Tên công ty"
            />}:
          </div>
          <Select
            allowClear
            options={companyMap}
            onChange={(value, option) =>
              handleChangeFilter({ company: option?.key }
              )}
            style={{ width: 200 }}>
          </Select>
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.department.table.name"
              defaultMessage="Tên phòng ban"
            />}:
          </div>
          <Select
            allowClear
            options={departmentMap}
            onChange={(value, option) =>
              handleChangeFilter({ department: option?.key }
              )}
            style={{ width: 200 }}>
          </Select>
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.timekeeping.checkIn"
              defaultMessage="Month"
            />}:
          </div>
          <DatePicker
            picker={'month'}
            format={DATE_FORMAT_MONTH}
            onChange={(e) => {
              const value = moment(e).format(DATE_FORMAT_MONTH)
              handleChangeFilter({ inAt: value !== 'Invalid date' ? value : undefined })
            }}
            defaultValue={moment(new Date(), DATE_FORMAT_MONTH)}
          />
        </Col>
      </Row>
    </Row>
  );
};

export default FilterBar;