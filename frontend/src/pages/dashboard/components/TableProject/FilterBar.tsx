import { Col, Input, Row, Select } from "antd";
import { FormattedMessage, useModel } from "umi";
import styles from '../style.less';
import { projectStatus } from "@/consts/project";
import access from "@/access";

interface FilterBarProps {
  handleChangeFilter: (value: API.ProjectQueryParams) => void;
}

const FilterBar = ({
  handleChangeFilter,
}: FilterBarProps) => {
  
  const { initialState } = useModel('@@initialState');
  const checkAccess = access(initialState);
  const statusMap: any[] = [];
  if (projectStatus) {
    for (let index in projectStatus) {
      statusMap.push({ value: projectStatus[index], key: projectStatus[index] });
    }
  }

  return (
    <Row className={styles.rowContainer}>
      <Row className={styles.oneRow}>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.project.projectNameLabel"
              defaultMessage="Tên dự án"
            />}:
          </div>
          <Input
            allowClear
            onChange={(event) =>
              handleChangeFilter({ title: event?.target?.value }
              )}
            style={{ width: checkAccess?.createAllocation ?  270 : 150 }}>
          </Input>
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
             id="pages.searchTable.updateForm.project.projectCodeLabel"
             defaultMessage="Code dự án"
            />}:
          </div>
          <Input
            allowClear
            onChange={(event) =>
              handleChangeFilter({ code: event?.target?.value }
              )}
            style={{ width: checkAccess?.createAllocation ?  270 : 150 }}>
          </Input>
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.project.statusLabel"
              defaultMessage="Trạng thái"
            />}:
          </div>
          <Select
            options={statusMap}
            allowClear
            onChange={(value, option) => {
              handleChangeFilter({ status: value}
              )}
            }
            style={{ width: checkAccess?.createAllocation ?  270 : 150 }}
            defaultValue={projectStatus.IN_PROGRESS}
            >
          </Select>
        </Col>
      </Row>
    </Row>
  );
};

export default FilterBar;