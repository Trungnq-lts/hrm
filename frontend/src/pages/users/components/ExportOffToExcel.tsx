import { exportOffDay } from '@/services/lotus/user';
import { Button } from 'antd';
import { useEffect, useState } from 'react';
import { VerticalAlignBottomOutlined } from '@ant-design/icons';
type BtnExportProps = {
  text: string;
};
const BtnExportOffDay = ({ text }: BtnExportProps) => {
  const [href, setHref] = useState<string>('');
  useEffect(() => {
    exportOffDay().then((res) => {
      const url = window.URL.createObjectURL(
        new Blob([res], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;',
        }),
      );
      setHref(url);
    });
  }, []);

  return (
    <a href={href} download={`Off days`}>
      <Button icon={<VerticalAlignBottomOutlined />} type="primary">
        {text}
      </Button>
    </a>
  );
};
export default BtnExportOffDay;
