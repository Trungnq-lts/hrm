import {Col, Row} from 'antd';
import moment from 'moment';
import styles from './style.less';
type AllocationTitleProps = {
    month:number,
    year:number
}

moment.locale('en');

const AllocationTitle = ({month,year}:AllocationTitleProps) => {
  const week = [
    {
      id: 2,
      value: 'Mon',
    },
    {
      id: 3,
      value: 'Tue',
    },
    {
      id: 4,
      value: 'Wed',
    },
    {
      id: 5,
      value: 'Thu',
    },
    {
      id: 6,
      value: 'Fri',
    },
    {
      id: 7,
      value: 'Sat',
    },
    {
      id: 1,
      value: 'Sun',
    },
  ];
  const getWeek = (day: number, month: number,year:number) => {
    const date = moment({ year, month: month - 1, day, hour : 1, minute :0, second : 0});
    const rs = date.format('ddd');
    return rs;
  };
  return (
    <Row className={styles.memberTitle}>
      <Col span={3}>
        <h2>Member</h2>
      </Col>
      <Col span={21}>
        <div className={styles.rowAllocation}>
          {Array.from(Array(moment(`${year}-${month}-01 12:00`).daysInMonth()).keys()).map(
            (value, index) => (
              <div key={index} className={styles.itemAllocation} style={{width: '30px'}}>
                <div className={styles.dayAllocation}>D{value + 1}</div>
                <div className={styles.dayAllocation}>{getWeek(value + 1, month,year)}</div>
              </div>
            ),
          )}
        </div>
      </Col>
    </Row>
  );
};

export default AllocationTitle;
