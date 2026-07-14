import { Button } from 'antd';
import { useState } from 'react';
import { VerticalAlignBottomOutlined } from '@ant-design/icons';
import { exportExcelTimekeepingError } from '@/services/lotus/timekeeping-errors';
import { useIntl } from 'umi';
type BtnExportProps = {
  date: string;
  text: string;
};
const BtnExportTimekeepingError = ({ date, text }: BtnExportProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [disable, setDisable] = useState<boolean>(false);
  const intl = useIntl();
  const alertExportExcel = intl.formatMessage({ id: 'error.error during query to export, please try again', defaultMessage: 'Lỗi khi tải về excel. Vui lòng thử lại sau!' });

  const exportExcel = async () => {
    setLoading(true);
    exportExcelTimekeepingError(date).then((res) => {
      const url = window.URL.createObjectURL(
        new Blob([res], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;',
        }),
      );
      const link = document.createElement('a');
      if (link.download !== undefined) {
        // Browsers that support HTML5 download attribute
        link.setAttribute('href', url);
        link.setAttribute('download', `timekeeping-error-in-month-${date}`);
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
      <Button
        loading={loading}
        disabled={disable}
        icon={<VerticalAlignBottomOutlined />}
        type="primary"
        onClick={() => exportExcel()}
      >
        {text}
      </Button>
  );
};
export default BtnExportTimekeepingError;
