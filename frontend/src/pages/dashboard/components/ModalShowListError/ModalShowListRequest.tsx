import React from 'react';
import { ModalForm } from '@ant-design/pro-form';
import { Button, Table } from 'antd';
import { FormattedMessage, useIntl } from 'umi';

export type ApproveFormProps = {
    values?: any;
};

const ModalShowListRequest: React.FC<ApproveFormProps> = ({
    values,
}) => {
  const intl = useIntl();
  const title = intl.formatMessage({ id: 'dashboard.header.title.dayoff', defaultMessage: 'Số ngày nghỉ' })
  const columns = [
    {
      title: (
        <FormattedMessage
          id="dashboard.modal.leave.type"
          defaultMessage="Loại nghỉ phép"
        />
      ),
      dataIndex: 'title',
      search:false,
    },
    {
      title: (
        <FormattedMessage
          id="dashboard.modal.leave.day"
          defaultMessage="Ngày nghỉ"
        />
      ),
      dataIndex: 'total',
      search:false,
    },
  ]

    return (
        <ModalForm
            title={title}
            trigger={<Button type="link" style={{ width: 50, height: 30 }}>Show more</Button>}
            submitter={false}
            width={600}
            style={{ overflowY: 'auto', maxHeight: 600 }}
        >
          <Table 
          dataSource={values} 
          columns={columns} 
          pagination={false}
          />
        </ModalForm>
    );
};

export default ModalShowListRequest;