import { exportExcel } from '@/services/lotus/allocations';
import { Button } from 'antd';
import { useEffect, useState } from 'react';
import { VerticalAlignBottomOutlined } from '@ant-design/icons';
import { useIntl } from 'umi';
type BtnExportProps = {
  date: string;
  text: string;
  contractType: string;
};
const BtnExport = ({ date, text, contractType }: BtnExportProps) => {
  const [href, setHref] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [disable, setDisable] = useState<boolean>(false);
  const intl = useIntl();
  const alertExportExcel = intl.formatMessage({ id: 'error.error during query to export, please try again', defaultMessage: 'Lỗi khi tải về excel. Vui lòng thử lại sau!' });

  const exportExcelAllocate = async () => {
    setLoading(true);
    exportExcel(date,contractType).then((res) => {
      const url = window.URL.createObjectURL(
        new Blob([res], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;',
        }),
      );
      const link = document.createElement('a');
      if (link.download !== undefined) {
        link.setAttribute('href', url);
        link.setAttribute('download', `allocation-in-month-${date}`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
      setLoading(false);
    })
      .catch(e => {
        alert(alertExportExcel);
        setDisable(true)
        setLoading(false);
      });
  }

  return (
    <Button loading={loading} disabled={disable} icon={<VerticalAlignBottomOutlined />} type="primary" onClick={() => exportExcelAllocate()}>
      {text}
    </Button>
  );
};
export default BtnExport;
