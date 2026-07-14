import { Col, DatePicker, Input, Row } from "antd";
import { FormattedMessage } from "umi";
import styles from './style.less';
import moment from "moment";
import { DATE_FORMAT_MONTH } from "@/utils/format";

interface FilterBarProps {
  handleChangeFilter: (value: API.UserAllocationParam) => void;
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
              id="pages.statisticalTable.allocate.month" 
              defaultMessage="Tháng"
            />}:
          </div>
          <DatePicker
            picker={'month'}
            allowClear
            onChange={(values) => {
              handleChangeFilter({
                month: values !== null ? moment(values).format(DATE_FORMAT_MONTH) : undefined
              })
            }}
          />
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.statisticalTable.allocate.project" 
              defaultMessage="Dự án"
            />}:
          </div>
          <Input
            allowClear
            onChange={(event) =>
              handleChangeFilter({ project: event?.target?.value }
              )}
            style={{ width: 270 }}>
          </Input>
        </Col>
      </Row>
    </Row>
  );
};

export default FilterBar;