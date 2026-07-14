import { Col, Row, Select } from "antd";
import { FormattedMessage } from "umi";
import styles from '../index.less';
interface FilterBarProps {
  handleChangeFilter: (value: API.DepartmentQueryParams) => void;
  companies: API.Company[];
  departments: API.Department[];
}

const FilterBar = ({
  handleChangeFilter,
  companies,
  departments,
}: FilterBarProps) => {

  const departmentName = new Array();
  if (departments && departments.length > 0) {
    for (const v of departments) {
      const department = departmentName.filter((value) => {
        const name = v?.name || ''
        return value?.value.toLocaleLowerCase().trim() == name.toLocaleLowerCase().trim()
      });
      if (department.length == 0)
        departmentName.push({
          key: `${v?.name}`,
          value: `${v?.name}`,
        });
    }
  }

  const departmentCode = new Array();
  if (departments && departments.length > 0) {
    for (const v of departments) {
      const department = departmentCode.filter((value) => {
        const code = v?.code || ''
        return value?.value.toLocaleLowerCase().trim() == code.toLocaleLowerCase().trim()
      });
      if (department.length == 0)
        departmentCode.push({
          key: `${v?.code}`,
          value: `${v?.code}`,
        });
    }
  }

  const companyList = new Array();
  if (companies && companies.length > 0) {
    for (const v of companies) {
      companyList.push({
        value: `${v?.code}`,
        key: `${v?.code}`,
      });
    }
  }

  return (
    <Row className={styles.rowContainer}>
      <Row className={styles.oneRow}>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.department.table.name"
              defaultMessage="Tên phòng ban"
            />}:
          </div>
          <Select
            style={{ minWidth: 150 }}
            options={departmentName}
            allowClear
            showSearch
            onChange={(value) => {
              handleChangeFilter({ name: value?.trim() || '' })
            }}
          />
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.department.table.code"
              defaultMessage="Mã số"
            />}:
          </div>
          <Select
            style={{ minWidth: 150 }}
            options={departmentCode}
            allowClear
            showSearch
            onChange={(value) => {
              handleChangeFilter({ code: value?.trim() || '' })
            }}
          />
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.user.companyNameLabel"
              defaultMessage="Tên công ty"
            />}:
          </div>
          <Select
            style={{ minWidth: 150 }}
            options={companyList}
            allowClear
            onChange={(value) => {
              handleChangeFilter({ company: value?.trim() || '' })
            }}
          />
        </Col>
      </Row>
    </Row>
  );
};

export default FilterBar;