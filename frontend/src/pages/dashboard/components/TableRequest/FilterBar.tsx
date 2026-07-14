import { Col, Input, Row, Select } from "antd";
import { FormattedMessage, useModel } from "umi";
import styles from '../style.less';
import access from "@/access";
import { listRequestStatus, requestStatus } from "@/consts/request";

interface FilterBarProps {
  handleChangeFilter: (value: API.RequestQueryParams) => void;
}

const FilterBar = ({
  handleChangeFilter,
}: FilterBarProps) => {
  const { initialState } = useModel('@@initialState');
  const checkAccess = access(initialState);

  const statusMap: any[] = [];
  if (listRequestStatus) {
    for (let status of listRequestStatus) {
      statusMap.push({ value: status.text, key: status.key });
    }
  }

  return (
    <Row className={styles.rowContainer}>
      <Row className={styles.oneRow}>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.user.fullNameLabel"
              defaultMessage="Họ và tên"
            />}:
          </div>
          <Input
            allowClear
            onChange={(event) =>
              handleChangeFilter({ username: event?.target?.value }
              )}
            style={{ width: checkAccess?.createAllocation ?  270 : 150}}>
          </Input>
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
             id="pages.searchTable.updateForm.request.projectLabel"
             defaultMessage="Dự án"
            />}:
          </div>
          <Input
            allowClear
            onChange={(event) =>
              handleChangeFilter({ project: event?.target?.value }
              )}
            style={{ width: checkAccess?.createAllocation ?  270 : 150}}>
          </Input>
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.request.statusLabel"
              defaultMessage="Trạng thái"
            />}:
          </div>
          <Select
            options={statusMap}
            allowClear
            onChange={(value, option) =>
              handleChangeFilter({ status: value }
              )}
            style={{ width: checkAccess?.createAllocation ?  270 : 150}}
            defaultValue={requestStatus.PENDING}>
          </Select>
        </Col>
      </Row>
    </Row>
  );
};

export default FilterBar;