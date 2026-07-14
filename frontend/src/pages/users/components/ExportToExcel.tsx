import { exportExcelContract } from '@/services/lotus/user';
import { Button, Tooltip } from 'antd';
import { useEffect, useState } from 'react';
import { VerticalAlignBottomOutlined } from '@ant-design/icons';
type BtnExportProps = {
  text: string;
};
const BtnExportContract = ({ text }: BtnExportProps) => {
  const [href, setHref] = useState<string>('');
  useEffect(() => {
    exportExcelContract().then((res) => {
      const url = window.URL.createObjectURL(
        new Blob([res], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;',
        }),
      );
      setHref(url);
    });
  }, []);

  return (
    <a href={href} download={`Contract-History`}>
      <Tooltip title={text}>
        <Button icon={<VerticalAlignBottomOutlined />} type="primary">
        </Button>
      </Tooltip>
    </a>
  );
};
export default BtnExportContract;
