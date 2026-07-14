import { Col, Input, Row } from "antd";
import { FormattedMessage } from "umi";
import styles from '../index.less';

interface FilterBarProps {
  handleChangeFilter: (value: API.NotificationsQueryParams) => void;
}

const FilterBar = ({
  handleChangeFilter,
}: FilterBarProps) => {

  return (
    <Row className={styles.rowContainer}>
      <Row className={styles.oneRow}>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.notification.table.subject" defaultMessage='Chủ đề'
            />}:
          </div>
          <Input
            allowClear
            onChange={(event) =>
              handleChangeFilter({ subject: event?.target?.value }
              )}
            style={{ width: 200 }}>
          </Input>
        </Col>
      </Row>
    </Row>
  );
};

export default FilterBar;