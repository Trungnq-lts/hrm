import access from '@/access';
import {
  deleteJobRequest,
  listJobTableAccepted,
} from '@/services/lotus/job-requests';
import { PageContainer } from '@ant-design/pro-layout';
import ProTable from '@ant-design/pro-table';
import React, { useRef, useState } from 'react'
import type { ActionType } from '@ant-design/pro-components';
import { PAGE_SIZE } from '@/utils/consts';
import PagingTotal from '../users/components/PagingTotal';
import { message, Modal } from 'antd';
import { useIntl, useModel } from 'umi';
import { configColumns } from './columns';
import type { ResponseError } from 'umi-request';
export type FormValueType = {} & Partial<API.JobCreateForm>;
export type UpdateFormProps = {
  onCancel: () => void;
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  modalVisible: boolean;
  values?: Partial<API.JobCreateForm> | undefined;
};

const CreateUpdateNewJob: React.FC<UpdateFormProps> = ({
  modalVisible,
  onSubmit,
  onCancel,
  values
}) => {
  const actionRef = useRef<ActionType>();
  const intl = useIntl();
  const { initialState } = useModel('@@initialState')
  const checkAccess = access(initialState)
  const [createUpdateModalVisible, handleCreateUpdateModalVisible] = useState<boolean>(false);
  const [currentRow, setCurrentRow] = useState<API.JobListItem>();

  const handleDelete = (e: API.JobListItem) => {
    Modal.confirm({
      title: intl.formatMessage({
        id: 'pages.searchTable.confirmDeleted',
        defaultMessage: 'Bạn chắc chắn muốn xóa!'
      }),
      onOk() { destroyJobrequests(e.id || '') },
      onCancel() { },
    });
  };

  const destroyJobrequests = async (id: any) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.deleting',
        defaultMessage: 'Đang xóa ...'
      }),
    );
    try {
      await deleteJobRequest(id)

      hide();
      message.success(
        intl.formatMessage({
          id: 'component.message.deleted',
          defaultMessage: 'Đã xóa thành công!'
        })
      );
      if (actionRef.current) actionRef.current.reload();
      return true;
    } catch (e) {
      hide();
      const err = e as ResponseError<API.ResError>;
      const { data } = err;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg, }));
      return false;
    }
  };
  const columns = configColumns({
    onDelete: handleDelete,
    onUpdate: (e: API.JobListItem) => {
      handleCreateUpdateModalVisible(true);
      setCurrentRow(e);
    },
    checkAccess,
  });
  return (
    <PageContainer>
      <ProTable<API.JobListItem, API.JobQueryParams >
        debounceTime={300}
        actionRef={actionRef}
        pagination={{
          pageSize: PAGE_SIZE,
          showTotal: (total, [rangeStart, rangeEnd]) => (
            <PagingTotal rangeStart={rangeStart} rangeEnd={rangeEnd} total={total} />
          ),
        }}
        rowKey="id"
        form={{
          syncToUrl: (values, type) => {
            if (type === 'get') {
              return { ...values, created_at: [values.startTime, values.endTime] };
            }
            return values;
          },
        }}
        search={{ labelWidth: 120 }}
        request={listJobTableAccepted}
        columns={columns}
      />
    </PageContainer>
  )
}
export default CreateUpdateNewJob;