import { Col, DatePicker, Input, Row } from "antd";
import { FormattedMessage } from "umi";
import styles from './styles.css';
import moment from "moment";
import { DATE_FORMAT } from "@/consts/report";
import { DATE_TIME_FORMAT } from "@/utils/format";

interface FilterBarProps {
  handleChangeFilter: (value: API.GetNewsParams) => void;
}

const FilterBar = ({
  handleChangeFilter,
}: FilterBarProps) => {
  const { RangePicker } = DatePicker;

  return (
    <Row className={styles.rowContainer}>
      <Row className={styles.oneRow}>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.news.form.title"
              defaultMessage='Tiêu đề'
            />}:
          </div>
          <Input
            allowClear
            onChange={(event) =>
              handleChangeFilter({ title: event?.target?.value }
              )}
            style={{ width: 270 }}>
          </Input>
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.news.table.period"
              defaultMessage='Khoảng thời gian'
            />}:
          </div>
          <RangePicker
            format={DATE_FORMAT}
            allowClear
            onChange={(values) => {
              handleChangeFilter({
                period: values !== null ?
                  [moment(values?.[0]).format(DATE_TIME_FORMAT), moment(values?.[1]).format(DATE_TIME_FORMAT)] : undefined
              })
            }}
          />
        </Col>
      </Row>
    </Row>
  );
};

export default FilterBar;