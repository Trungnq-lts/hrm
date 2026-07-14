import {getMemberInProject} from '@/services/lotus/project';
import {PageContainer} from '@ant-design/pro-components';
import {ProFormDatePicker} from '@ant-design/pro-form';
import moment from 'moment';
import {useEffect, useState} from 'react';
import {FormattedMessage, useParams, useModel} from 'umi';
import {Params} from '..';
import AllocationRow from './AllocationRow';
import AllocationTitle from './AllocationTitle';
import VersionManagerTab from './VersionManagerTab';
import access from '@/access';
interface Props {
  isRefresh: boolean;
  refreshPage: () => void;
  projectData: API.Project
}

const AllocationTab = ({projectData, isRefresh, refreshPage}: Props) => {
  const { initialState } = useModel('@@initialState');
  const checkAccess = access(initialState);
  const id = useParams<Params>().id;
  const [members, setMembers] = useState<API.UserProjectItem[]>([]);
  const [currentDate,setCurrentDate] = useState(moment().format('YYYY-MM'))
  useEffect(() => {
    getMemberInProject(id, currentDate).then((data: any) => {
      setMembers(data);
    });
  },[currentDate]);
  const month = moment(currentDate).month()+1;
  const year = moment(currentDate).year();
  return (
    <PageContainer>
        {
          checkAccess.updateAllocation &&
          <VersionManagerTab isRefresh={isRefresh} refreshPage={refreshPage} projectData={projectData as API.Project} />
        }
      <ProFormDatePicker
        fieldProps={{
          value:moment(currentDate),
          picker: 'month',
          format:'YYYY-MM',
          onChange: value => {
            if(value) setCurrentDate(value.format('YYYY-MM'))
          },
        }}

        label={
          <FormattedMessage id="pages.statisticalTable.allocate.month" defaultMessage="Tháng" />
        }
      />
      <div style={{background:'#ffff'}}>
      <AllocationTitle month={month} year={year} />
      {members.map(member => {
        if(member.allocations && member.allocations?.length>0){
          return <AllocationRow key={member?.id} month={month} year={year} member={member} />;
        }
        return;
      })}
      </div>
    </PageContainer>
  );
};

export default AllocationTab;
