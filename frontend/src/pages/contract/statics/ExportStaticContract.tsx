import { Button } from 'antd';
import moment from 'moment';
import { memo, useMemo } from 'react';
import { CSVLink } from 'react-csv';
interface ExportContractProps {
  dataUserContracts: any[],
}

const headers = [
    {
        label: "Họ và tên",   
        key: "fullname",
    },
    {
        label: "Tên hợp đồng",
        key: "nameContract"
    },
    {
        label: "Mã hợp đồng",
        key: "codeContract"
    },
    {
        label: "Hạn hợp đồng",
        key: "endAtContract"
    },
];

const ExportStaticContract = ({dataUserContracts}: ExportContractProps) => {
  const data = useMemo(()=>{
    return dataUserContracts?.map((dataUserContract)=>{
      return {
        fullname: dataUserContract?.fullname,
        nameContract: dataUserContract?.currentContract?.contract?.name,
        codeContract: dataUserContract?.currentContract?.contract?.code,
        endAtContract: moment(dataUserContract?.currentContract?.endAt as string).format('DD-MM-YYYY') ,
      }
    })
  },[dataUserContracts])
    return (
        <CSVLink title={'Statics'} filename={'StaticsContract'} headers={headers} data={data}>
            <Button type='primary'>
                Export
            </Button>
        </CSVLink>

    )
}

export default memo(ExportStaticContract) 