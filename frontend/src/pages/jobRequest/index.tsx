import access from '@/access';
import {
  addJobs,
  acceptJobRequest,
  rejectJobRequest,
  listJobTableNew,
  updateJobRequest,
} from '@/services/lotus/job-requests';
import { PageContainer } from '@ant-design/pro-layout';
import ProTable from '@ant-design/pro-table';
import React, { useRef, useState } from 'react'
import type { ActionType } from '@ant-design/pro-components';
import { PAGE_SIZE } from '@/utils/consts';
import PagingTotal from '../users/components/PagingTotal';
import { PlusOutlined } from '@ant-design/icons';
import { Button, message, Modal } from 'antd';
import { useIntl, FormattedMessage, useModel, history } from 'umi';
import CreateJobRequests from './components/CreateJobRequests';
import { configColumns } from './columns';
import { convertDataCreate } from './helper';
import { ROUTES } from '@/consts/route';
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
  const handleAddJobs = async (values: FormValueType) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.creating',
        defaultMessage: 'Đang tạo....',
      }),
    );
    return await addJobs(convertDataCreate(values))
      .then(() => {
        hide();
        message.success(
          intl.formatMessage({
            id: 'component.message.addedSuccessfully',
            defaultMessage: 'Thêm mới thành công!'
          })
        );
        return true;
      })
      .catch(e => {
        message.error(
          intl.formatMessage({
            id: 'component.message.addedError',
            defaultMessage: 'Thêm mới bị lỗi. Xin thử lại!'
          })
        );
        return false;
      });
  };
  const handleReject = async (values: API.JobListItem) => {
    Modal.confirm({
      title: intl.formatMessage({
        id: 'pages.searchTable.confirmReject',
        defaultMessage: 'Bạn chắc chắn hủy bỏ?'
      }),
      onOk() {
        const notify = message.loading(
          intl.formatMessage({
            id: 'component.message.updating',
            defaultMessage: 'Đang tạo....',
          }),
        );
        rejectJobRequest(values.id)
          .then(() => {
            notify();
            if (actionRef.current && actionRef.current.reloadAndRest) {
              actionRef?.current?.reloadAndRest();
            }
            message.success(
              intl.formatMessage({
                id: 'component.message.rejectHandle',
                defaultMessage: 'Đã hủy bỏ!'
              }), 2
            );
            return true;
          })
          .catch(() => {
            message.error(
              intl.formatMessage({
                id: 'component.message.updatedError',
                defaultMessage: 'Có lỗi xảy ra, vui lòng kiểm tra lại.!'
              }), 2
            );
            return false;
          })
      },
      onCancel() { },
    });
  };
  const handleApprove = async (values: API.JobListItem) => {
    Modal.confirm({
      title: intl.formatMessage({
        id: 'pages.searchTable.confirmApprove',
        defaultMessage: 'Bạn muốn chấp thuận yêu cầu tuyển dụng này?'
      }),
      onOk() {
        const notify = message.loading(
          intl.formatMessage({
            id: 'component.message.updating',
            defaultMessage: 'Đang cập nhật....',
          }),
        );
        acceptJobRequest(values.id)
          .then(() => {
            notify();
            if (actionRef.current && actionRef.current.reloadAndRest) {
              actionRef?.current?.reloadAndRest();
            }
            message.success(
              intl.formatMessage({
                id: 'component.message.approveHandle',
                defaultMessage: 'Đã chấp nhận!'
              }), 2
            );
            history.push(`${ROUTES.RECRUITMENT_JOB_REQUESTS}`);
            return true;
          })
          .catch(() => {
            message.error(
              intl.formatMessage({
                id: 'component.message.updatedError',
                defaultMessage: 'Có lỗi xảy ra, vui lòng kiểm tra lại.!'
              }), 2
            );
            return false;
          })
      },
      onCancel() { },
    });
  };
  const handleUpdate = async (values: API.JobListItem, id: String) => {
    return await updateJobRequest(convertDataCreate(values), id)
      .then(() => {
        message.success(
          intl.formatMessage({
            id: 'component.message.updated',
            defaultMessage: 'Đã cập nhật!'
          }), 2
        );
        return true;
      })
      .catch(() => { });
  };
  let columns = configColumns({
    onReject: handleReject,
    onApprove: handleApprove,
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
        toolBarRender={() => [
          <Button
            type="primary"
            key="primary"
            onClick={() => { handleCreateUpdateModalVisible(true); }}
            disabled={!checkAccess.createJobRequest}
          >
            <PlusOutlined /> <FormattedMessage id="pages.searchTable.new" defaultMessage="New" />
          </Button>
        ]}
        request={listJobTableNew}
        columns={columns}
      />
      <CreateJobRequests
        onSubmit={async (value, cb) => {
          if (!currentRow || !currentRow?.id) {
            const success = await handleAddJobs(value);
            if (success) {
              handleCreateUpdateModalVisible(false);
              history.push(`${ROUTES.RECRUITMENT_JOB_REQUEST}`);
              if (actionRef.current && actionRef.current.reloadAndRest) {
                actionRef?.current?.reloadAndRest();
              }
              if (typeof cb === 'function') {
                cb();
              }
            }
            return;
          }
          const success = await handleUpdate(value, currentRow.id);
          if (success) {
            handleCreateUpdateModalVisible(false);
            history.push(`${ROUTES.RECRUITMENT_JOB_REQUEST}`);
            setCurrentRow(undefined);
            if (actionRef.current && actionRef.current.reloadAndRest)
              actionRef?.current?.reloadAndRest();
            if (typeof cb === 'function') cb();
          }
        }}
        onCancel={() => {
          handleCreateUpdateModalVisible(false);
          if (actionRef.current && actionRef.current.reload) {
            actionRef?.current?.reload();
          }
        }}
        modalVisible={createUpdateModalVisible}
        values={currentRow}
      />
    </PageContainer>
  )
}
export default CreateUpdateNewJob;
