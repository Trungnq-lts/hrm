import React, { useEffect, useState } from 'react';
import { useIntl, FormattedMessage } from 'umi';
import { Modal } from 'antd';
import ProTable, { ProColumns } from '@ant-design/pro-table';
import moment from 'moment';
import { getProjectHistory } from '@/services/lotus/project-history';
export type FormValueType = {} & Partial<API.ProjectListItem>;

export type UpdateFormProps = {
  onCancel: () => void;
  modalVisible: boolean;
  values?: API.ProjectListItem | undefined;
};

const History: React.FC<UpdateFormProps> = ({
  modalVisible,
  onCancel,
  values,
}) => {
  const intl = useIntl();
  const [listHistory, setListHistory] = useState<API.ProjectHistoryListItem[]>([])

  const titleText = intl.formatMessage({
    id: 'pages.project.management.history',
    defaultMessage: 'Lịch sử chỉnh sửa',
  });
  const cols: ProColumns<API.ProjectHistoryListItem>[] = [
    {
      title: (
        <FormattedMessage
          id="pages.project.management.updateAt"
          defaultMessage="Cập nhật vào lúc"
        />
      ),
      dataIndex: 'createdAt',
      valueType: 'date',
      search: false,
      render: (text, record) => new Date(record?.createdAt || "")?.toLocaleString()
    },

    {
      title: (
        <FormattedMessage
          id="pages.project.management.history.updater"
          defaultMessage="Người cập nhật"
        />
      ),
      dataIndex: 'userId',
      render: (_, value) => {
        return value?.user?.username
      }
    },

    {
      title: (
        <FormattedMessage
          id="pages.project.management.history.type"
          defaultMessage="Loại"
        />
      ),
      dataIndex: 'type',
    },

    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.projectCodeLabel"
          defaultMessage="Code dự án"
        />
      ),
      dataIndex: 'code',
      render: (_, value) => {
        return value?.project?.code
      }
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.projectNameLabel"
          defaultMessage="Tên dự án"
        />
      ),
      dataIndex: 'title',
      render: (_, value) => {
        return value?.project?.title
      }
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.projectmanagerLabel"
          defaultMessage="Project manager"
        />
      ),
      dataIndex: 'pmUsername',
      valueType: 'select',
      render: (_, value) => {
        return value?.project?.pm?.username
      }
    },
    {
      title: (
        <FormattedMessage
          id="pages.project.createUpdateForm.selectCustomerLable"
          defaultMessage="Khách hàng"
        />
      ),
      dataIndex: 'customer',
      render: (_, value) => {
        return value?.project?.customer?.name
      }
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.estimationEffort"
          defaultMessage="Estimation Effort"
        />
      ),
      dataIndex: 'estimationEffort',
      search: false,
      render: (_, value) => {
        return value?.project?.estimationEffort
      }
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.billableEffort"
          defaultMessage="Billable Effort"
        />
      ),
      dataIndex: 'billableEffort',
      search: false,
      render: (_, value) => {
        return value?.project?.billableEffort
      }
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.statusLabel"
          defaultMessage="Trạng thái"
        />
      ),
      dataIndex: 'status',
      render: (_, value) => {
        return value?.project?.status
      }
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.startTimeLabel"
          defaultMessage="Thời gian bắt đầu"
        />
      ),
      dataIndex: 'startAt',
      valueType: 'date',
      search: false,
      render: (_, value) => (value?.project?.startAt ? moment(value?.project?.startAt as string).format('DD/MM/YY') : '')

    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.endTimeLabel"
          defaultMessage="Thời gian kết thúc"
        />
      ),
      dataIndex: 'endAt',
      valueType: 'date',
      search: false,
      render: (_, value) => (value?.project?.endAt ? moment(value?.project?.endAt as string).format('DD/MM/YY') : '')
    },
    {
      title: (
        <FormattedMessage
          id='pages.searchTable.updateForm.user.onusLabel'
          defaultMessage='Phòng ban'
        />
      ),
      dataIndex: 'departmentId',
      render: (_, value) => {
        return value?.project?.department?.name
      }
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.nodeLabel"
          defaultMessage="Ghi chú"
        />
      ),
      dataIndex: 'description',
      search: false,
      render: (_, value) => {
        return value?.project?.description
      }
    },
  ];

  const getData = async () => {
    const res = values?.id && await getProjectHistory(values?.id)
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
      {values && values?.code && <h2>{values.code}</h2>}
      <ProTable<API.ProjectHistoryListItem>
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
