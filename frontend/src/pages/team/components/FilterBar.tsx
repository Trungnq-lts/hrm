import { Col, Input, Row, Select } from "antd";
import { FormattedMessage } from "umi";
import styles from '../index.less';

interface FilterBarProps {
  handleChangeFilter: (value: API.TeamQueryParams) => void;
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
        const code = v?.code || ''
        return value?.value.toLocaleLowerCase().trim() == code.toLocaleLowerCase().trim()
      });
      if (department.length === 0)
        departmentName.push({
          key: `${v?.id}`,
          value: `${v?.name}`,
        });
    }
  }

  const companyList = new Array();
  if (companies && companies.length > 0) {
    for (const v of companies) {
      companyList.push({
        key: `${v?.id}`,
        value: `${v?.name}`,
      });
    }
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
            style={{ minWidth: 200 }}
            options={companyList}
            allowClear
            onChange={(value, option) => {
              handleChangeFilter({ companyId: option?.key || '' })
            }}
          />
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.department.table.name"
              defaultMessage="Tên phòng ban"
            />}:
          </div>
          <Select
            style={{ minWidth: 200 }}
            options={departmentName}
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
              id="pages.team.table.name"
              defaultMessage="Tên bộ phận"
            />}:
          </div>
          <Input
            style={{ minWidth: 120 }}
            allowClear
            onChange={(event) => {
              handleChangeFilter({ name: event?.target?.value.trim() || '' })
            }}
          />
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.team.table.title"
              defaultMessage="Chức danh"
            />}:
          </div>
          <Input
            style={{ minWidth: 120 }}
            allowClear
            onChange={(event) => {
              handleChangeFilter({ title: event?.target?.value.trim() || '' })
            }}
          />
        </Col>
      </Row>
    </Row>
  );
};

export default FilterBar;