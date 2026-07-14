import { Button } from 'antd';
import { useEffect, useState } from 'react';
import { VerticalAlignBottomOutlined } from '@ant-design/icons';
import { exportExcel } from '@/services/lotus/report';
type BtnExportProps = {
  date: string;
  text: string;
};
const BtnExport = ({ date, text }: BtnExportProps) => {
  const [href, setHref] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [disable, setDisable] = useState<boolean>(false);

  useEffect(() => {
    setLoading(true);
    exportExcel(date).then((res) => {
      const url = window.URL.createObjectURL(
        new Blob([res], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;',
        }),
      );
      setHref(url);
      setLoading(false);
    })
      .catch(e => {
        alert('error during query to export, please try again!');
        setDisable(true)
        setLoading(false);
      });
  }, [date]);

  return (
    <a href={href} download={`Resource-Dashboard-${date}`}>
      <Button
        loading={loading}
        disabled={disable}
        icon={<VerticalAlignBottomOutlined />}
        type="primary"
      >
        {text}
      </Button>
    </a>
  );
};
export default BtnExport;
