import { Button } from 'antd';
import { DownloadOutlined } from '@ant-design/icons';
import { ValueFilter } from '..';
import { sheetResourceByDepartment, sheetResourceByDepartmentMonthByMonth, sheetResourceByProject } from '@/consts/report';
import { useMemo } from 'react';
import { CSVLink } from 'react-csv';
import { reportTypeTable } from '@/consts/report';
import { useIntl } from 'umi';

type BtnExportProps = {
  date: string;
  text: string;
  data: API.ResourceResponse[],
  valueFilter: ValueFilter
};

const BtnExport = ({ date, text, data, valueFilter }: BtnExportProps) => {
  const intl = useIntl()
  const dataTranform = useMemo(() => {
    return data.map((value: API.ResourceResponse, index: number) => {
      return {
        ...value,
        ee: `${value?.ee}%`,
        no: index + 1,
        month: (value.month != undefined) ? `${intl.formatMessage({ id: 'pages.common.' + valueFilter.viewDetail })} ${(value.month + 1)}` : ''
      }
    })
  }, [data])

  const getSheetHeader = (valueFilter: ValueFilter) => {
    let result = sheetResourceByProject;
    if (valueFilter.type === reportTypeTable.department) {
      result = valueFilter?.viewDetail ? sheetResourceByDepartmentMonthByMonth(intl.formatMessage({ id: 'pages.common.' + valueFilter.viewDetail })) :
        sheetResourceByDepartment
    } else {
      result = sheetResourceByProject;
    }
    return result
  }
  const headers = getSheetHeader(valueFilter);

  return (
    <CSVLink title='Resource-Dashboard' filename='Resource-Dashboard' headers={headers} data={dataTranform || []}>
      <Button type='primary'>
        <DownloadOutlined /> Export
      </Button>
    </CSVLink>
  )
};
export default BtnExport;
