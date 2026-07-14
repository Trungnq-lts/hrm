import { DayOfWeek } from '@/utils/consts';
import {Col, Row} from 'antd';
import Tooltip from 'antd/es/tooltip';
import moment from 'moment';
import Style from './style.less';
type AllocationRowProps = {
  month: number;
  year: number;
  member: API.UserProjectItem;
};


const AllocationRow = ({year, month, member}: AllocationRowProps) => {
  const getEffort = (day:number,allocations?:API.AllocationListItem[]) =>{
    const date = moment(`${year}-${month}-${day} 12:00:00`);
    const isSatOrSun = date.day() == DayOfWeek.SUN || date.day() == DayOfWeek.SAT;
    if(isSatOrSun || !allocations) return 0;  
    let effort = 0;
    allocations.forEach(allocation=>{
      const isEffort = date >= moment(allocation.startAt).set('hour',0) && date <= moment(allocation.endAt).set('hour',23);
      if(isEffort){
        effort += allocation.effort || 0;
      }
    })
    return effort ? effort.toFixed(1): 0;
        
  }
  return (
    <Row style={{marginTop: 10,padding:'0 20px'}}>
      <Col span={3}>
        <h2 style={{textTransform: 'uppercase'}}>{member.username}</h2>
      </Col>
      <Col span={21}>
        <div className={Style.rowAllocation}>
          {Array.from(Array(moment(`${year}-${month}-01 12:00:00`).daysInMonth()).keys()).map(
            (value, index) => (
              <Tooltip key={index} title={index + 1}>
                <div className={Style.itemEffort}>{getEffort(value+1,member.allocations)}</div>
              </Tooltip>
            ),
          )}
        </div>
      </Col>
    </Row>
  );
};
export default AllocationRow;
