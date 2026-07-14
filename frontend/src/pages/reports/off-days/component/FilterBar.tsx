import { AutoComplete, Col, Input, Row, Select } from "antd";
import { FormattedMessage } from "umi";
import styles from '../index.less';
import moment from "moment";
import { ProFormDatePicker } from "@ant-design/pro-form";
import { DATE_FORMAT_YEAR } from "@/consts/report";

interface FilterBarProps {
  handleChangeFilter: (value: API.ReportOffDayParams) => void;
  departmentSearch: any[];
  projectSearch: API.ProjectListItem[];
}

const FilterBar = ({
  handleChangeFilter,
  departmentSearch,
  projectSearch,
}: FilterBarProps) => {

  const mapDepartment: any[] = [];
  if (departmentSearch && departmentSearch.length > 0) {
    for (const department of departmentSearch) {
      mapDepartment.push({ key: `${department?.code}`, value: department?.label });
    }
  }

  const mapProject: any[] = [];
  if (projectSearch && projectSearch.length > 0) {
    for (const project of projectSearch) {
      mapProject.push({ value: `${project?.code}`, key: project?.id });
    }
  }

  return (
    <Row className={styles.rowContainer}>
      <Row className={styles.oneRow}>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.report.offDay.username"
              defaultMessage="Tên đăng nhập"
            />}:
          </div>
          <Input
            allowClear
            onChange={(value) =>
              handleChangeFilter({ username: value?.target?.value }
              )}
            style={{ width: 200 }}>
          </Input>
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.report.offDay.department"
              defaultMessage="Phòng ban"
            />}:
          </div>
          <Select
            style={{ width: 200 }}
            options={mapDepartment}
            allowClear
            showSearch
            onChange={(value, option) => {
              handleChangeFilter({ department: option?.key })
            }}
          />
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.report.offDay.project"
              defaultMessage="Dự án"
            />}:
          </div>
          <AutoComplete
            style={{ width: 200 }}
            options={mapProject}
            allowClear
            showSearch
            onSelect={(value: any, option: any) => {
              handleChangeFilter({ project: option?.key })
            }}
            onClear={() => handleChangeFilter({ project: undefined })}
            filterOption={true}
          />
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.report.offDay.year"
              defaultMessage="Năm"
            />}:
          </div>
          <ProFormDatePicker
            style={{ width: 200 }}
            fieldProps={{
              picker: 'year',
              format: DATE_FORMAT_YEAR,
              onChange: (e) => {
                const value = moment(e).format(DATE_FORMAT_YEAR)
                handleChangeFilter({ year: value !== 'Invalid date' ? value : undefined })
              },
              defaultValue: moment(new Date(), DATE_FORMAT_YEAR),
            }}

          />
        </Col>
      </Row>
    </Row>
  );
};

export default FilterBar;