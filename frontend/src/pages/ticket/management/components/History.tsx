import React, { useEffect, useState } from 'react';
import { useIntl, FormattedMessage } from 'umi';
import { Modal } from 'antd';
import ProTable, { ProColumns } from '@ant-design/pro-table';
import moment from 'moment';
import { getTicketHistory } from '@/services/lotus/ticket';
import { TypeRequestTicket } from '@/consts/ticket-request';
export type FormValueType = {} & Partial<API.TicketListItem>;

export type UpdateFormProps = {
  onCancel: () => void;
  modalVisible: boolean;
  values?: API.TicketListItem | undefined;
};

const History: React.FC<UpdateFormProps> = ({
  modalVisible,
  onCancel,
  values,
}) => {
  const intl = useIntl();
  const [listHistory, setListHistory] = useState<API.TicketHistoryListItem[]>([])

  const titleText = intl.formatMessage({
    id: 'pages.ticket.management.history',
    defaultMessage: 'Lịch sử sử dụng vé xe',
  });

  const cols: ProColumns<API.TicketHistoryListItem>[] = [
    {
      title: (
        <FormattedMessage
          id="pages.ticket.management.history.start"
          defaultMessage="Thời gian"
        />
      ),
      dataIndex: 'createdAt',
      valueType: 'date',
      search: false,
      render: (_, value) => (value?.createdAt ? moment(value?.createdAt as string).format('hh:mm, DD/MM/YY') : '')

    },

    {
      title: (
        <FormattedMessage
          id="pages.ticket.management.table.user"
          defaultMessage="Tên đăng nhập"
        />
      ),
      dataIndex: 'userId',
      render: (_, value) => {
        return value?.username
      }
    },

    {
      title: (
        <FormattedMessage
          id="pages.ticket.provide.type"
          defaultMessage="Loại yêu cầu"
        />
      ),
      dataIndex: 'requestTicketId',
      render: (_, value) => {
        if (value?.requestTicket?.type === TypeRequestTicket.PROVIDE) {
          return <FormattedMessage
            id="pages.ticket.provide"
            defaultMessage="Cấp vé xe"
          />
        } else if (value?.requestTicket?.type === TypeRequestTicket.RETURN) {
          return <FormattedMessage
            id="pages.ticket.return"
            defaultMessage="Trả vé xe"
          />
        }
        return '-'
      },
    },
  ];

  const getData = async () => {
    const res = values?.id && await getTicketHistory(values?.id)
    if (res) {
      setListHistory(res)
    }
  }

  useEffect(() => {
    getData()
  }, [values])
  return (
    <Modal
      title={titleText}
      visible={modalVisible}
      cancelText={'Close'}
      okButtonProps={{ style: { display: 'none' } }}
      width={1400}
      onCancel={() => {
        onCancel();
      }}>
      {values && values?.code && <h2>
        <FormattedMessage
          id="pages.ticket.management.table.code"
          defaultMessage="Số vé xe"
        />: {values.code}</h2>}
      <ProTable<API.TicketHistoryListItem>
        debounceTime={300}
        style={{ maxHeight: '400px', overflowY: 'scroll' }}
        rowKey="id"
        pagination={false}
        search={false}
        toolBarRender={false}
        dataSource={listHistory}
        columns={cols}
      />
    </Modal>
  );
};

export default History;