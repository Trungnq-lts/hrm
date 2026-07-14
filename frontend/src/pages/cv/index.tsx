import access from '@/access';
import { PAGE_SIZE } from '@/utils/consts';
import { PlusOutlined, VerticalAlignBottomOutlined } from '@ant-design/icons';
import { PageContainer } from '@ant-design/pro-layout';
import ProTable, { ActionType } from '@ant-design/pro-table';
import { Button, message } from 'antd';
import { useRef, useState } from 'react';
import { FormattedMessage, useIntl, useModel, history } from 'umi';
import { configColumns } from './column';
import type { ResponseError } from 'umi-request';
import PagingTotal from '../users/components/PagingTotal';
import CreateUpdateCV, { FormValueType } from './components/CreateUpdateCV';
import { addCv, listCV, updateCV } from '@/services/lotus/cv';
import { convertDataCreate, convertDataCreateSkill, convertDataUpdate, convertDataReUpJobs } from './helper';
import UploadFileCV from './components/UploadFileCV';
import CreateUpdateSkill, { FormValueTypeSkill } from './components/CreateUpdateSkill';
import { addSkill } from '@/services/lotus/skill';
import ReUpCreateCv from './components/ReUpCreateCV';
import { addCandidate } from '@/services/lotus/candidate';
import { FormValueTypeCandidate } from '../job-requests/candidate/components/CreateCandidate';
import { sendMailOffer } from '@/services/lotus/offer';
import { ROUTES } from '@/consts/route';
export type FormValueTypeInterView = {} & Partial<API.InterviewListItem>;
const CVPage: React.FC = () => {
  const [UploadFileCv, setUploadFileCv] = useState<boolean>(false);
  const { initialState } = useModel('@@initialState');
  const checkAccess = access(initialState);
  const actionRef = useRef<ActionType>();
  const intl = useIntl();
  const [createUpdateModalVisible, handleCreateUpdateModalVisible] = useState<boolean>(false);
  const [createUpdateModalVisibleSkill, handleCreateUpdateModalVisibleSkill] = useState<boolean>(false);
  const [createReUpdateModalCv, handleCreateReUpdateModalCv] = useState<boolean>(false)
  const [currentRow, setCurrentRow] = useState<API.CvListItem>();
  const [currentRowSkill, setCurrentRowSkill] = useState<API.SkillParams>();
  const [listRequest, setListRequest] = useState<API.CVQueryParams[]>([]);
  const [currentCv, setCurrentCv] = useState<API.CvListID>();
  const handleAdd = async (fields: FormValueType, id?: String) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.creating',
        defaultMessage: 'Đang tạo....'
      })
    );
    try {
      await addCv(convertDataCreate(fields, id));
      hide();
      message.success(
        intl.formatMessage({ id: 'component.message.addedSuccessfully', defaultMessage: 'Thêm mới thành công!' })
      );
      return true;
    } catch (error) {
      hide();
      const e = error as ResponseError<API.ResError>;
      const { data } = e;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg }));
      return false;
    }
  };
  const handleUpdate = async (fields: FormValueType, id?: String) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.updateing', defaultMessage: 'Đang cập nhật....' }));
    try {
      await updateCV(convertDataUpdate(fields), id);
      hide();
      message.success(intl.formatMessage({ id: 'component.message.updated', defaultMessage: 'Cập nhật thành công!' }));
      return true;
    } catch (error) {
      hide();
      const e = error as ResponseError<API.ResError>;
      const { data } = e;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg }));
      return false;
    }
  };
  const handleAddSkill = async (fields: FormValueTypeSkill, id?: String) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.creating',
        defaultMessage: 'Đang tạo....',
      }),
    );
    try {
      await addSkill(convertDataCreateSkill(fields));
      hide();
      message.success(
        intl.formatMessage({
          id: 'component.message.addedSuccessfully',
          defaultMessage: 'Thêm mới thành công!'
        })
      );
      return true;
    } catch (error) {
      message.error(
        intl.formatMessage({
          id: 'component.message.addedError',
          defaultMessage: 'Thêm mới bị lỗi. Xin thử lại!'
        })
      );
      return false;
    }
  };
  const columns = configColumns({
    onReview: (e: API.CvListItem, type, checked) => {
      setListRequest((preListRequest: any) => {
        if (preListRequest.includes(e)) {
          return preListRequest.filter((item: any) => item?.name !== e?.name)
        }
        else {
          return [...preListRequest, e]
        }
      });
    },
    onUpdate: (e: API.CvListItem) => {
      handleCreateUpdateModalVisible(true);
      setCurrentRow(e);
    },
    checkAccess,
  });
  const handleAddJobRequest = async (fields: FormValueTypeCandidate,) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.creating',
        defaultMessage: 'Đang tạo....',
      }),
    );
    try {
      await addCandidate(convertDataReUpJobs(fields));
      hide(); ``
      message.success(
        intl.formatMessage({
          id: 'component.message.addedSuccessfully',
          defaultMessage: 'Thêm mới thành công!'
        })
      );
      return true;
    } catch (error) {
      message.error(
        intl.formatMessage({
          id: 'component.message.addedError',
          defaultMessage: 'Thêm mới bị lỗi. Xin thử lại!'
        })
      );
      return false;
    }
  };
  return (
    <PageContainer>
      <ProTable<API.Company, API.CompanyParams>
        debounceTime={300}
        actionRef={actionRef}
        pagination={{
          pageSize: PAGE_SIZE,
          showTotal: (total, [rangeStart, rangeEnd]) => (
            <PagingTotal rangeStart={rangeStart} rangeEnd={rangeEnd} total={total} />
          ),
        }}
        search={{ labelWidth: 120 }}
        rowKey="id"
        form={{
          syncToUrl: (values, type) => {
            if (type === 'get') {
              return { ...values, created_at: [values.startTime, values.endTime] };
            }
            return values;
          },
        }}
        toolBarRender={() => [
          <Button
            type="primary"
            key="primary"
            onClick={() => {
              handleCreateReUpdateModalCv(true);
            }}
            disabled={!checkAccess.createUpdateCv}>
            <PlusOutlined /> <FormattedMessage id="pages.cv.reUpdate.cv" defaultMessage="ReUp" />
          </Button>,
          <Button
            type="primary"
            key="primary"
            onClick={() => {
              handleCreateUpdateModalVisible(true);
            }}
            disabled={!checkAccess.createUpdateCv}>
            <PlusOutlined /> <FormattedMessage id="pages.searchTable.newcv" defaultMessage="New" />
          </Button>,
          <Button
            type="primary"
            key="primary"
            onClick={() => {
              handleCreateUpdateModalVisibleSkill(true);
            }}
            disabled={!checkAccess.createUpdateCv}>
            <PlusOutlined /> <FormattedMessage id="pages.searchTable.newskill" defaultMessage="New" />
          </Button>,

          <Button
            type="primary"
            icon={<VerticalAlignBottomOutlined />}
            onClick={() => setUploadFileCv(true)}
            disabled={!checkAccess.createUpdateCv}
          >
            Import cv
          </Button>,
        ]}
        columns={columns}
        request={listCV}
      />
      <UploadFileCV
        modalVisible={UploadFileCv}
        onCancel={() => {
          setUploadFileCv(false);
          if (actionRef.current && actionRef.current.reloadAndRest) {
            actionRef?.current?.reloadAndRest();
          }
        }}
      />
      <CreateUpdateCV
        onSubmit={async (value, cb) => {
          if (!currentRow || !currentRow?.id) {
            const success = await handleAdd(value);
            if (success) {
              handleCreateUpdateModalVisible(false);
              history.push(ROUTES.RECRUITMENT_CVS);
              if (actionRef.current && actionRef.current.reloadAndRest) {
                actionRef?.current?.reloadAndRest();
              }
              if (typeof cb === 'function') cb();
            }
            return;
          }

          const success = await handleUpdate(value, currentRow.id);
          if (success) {
            handleCreateUpdateModalVisible(false);
            setCurrentRow(undefined);
            history.push(ROUTES.RECRUITMENT_CVS);
            if (actionRef.current && actionRef.current.reloadAndRest) {
              actionRef?.current?.reloadAndRest();
            }
            if (typeof cb === 'function') cb();
          }
        }}
        onCancel={() => {
          handleCreateUpdateModalVisible(false)
          if (actionRef.current && actionRef.current.reload) {
            actionRef?.current?.reload();
          }
        }}
        modalVisible={createUpdateModalVisible}
        values={currentRow}
      />
      <CreateUpdateSkill
        modalVisible={createUpdateModalVisibleSkill}
        onSubmit={async (value, cb) => {
          if (!currentRowSkill || !currentRowSkill?.id) {
            const success = await handleAddSkill(value);
            if (success) {
              handleCreateUpdateModalVisibleSkill(false);
              if (actionRef.current && actionRef.current.reloadAndRest) {
                actionRef?.current?.reloadAndRest();
              }
              if (typeof cb === 'function') {
                cb();
              }
            }
            return;
          }
        }}
        onCancel={() => {
          handleCreateUpdateModalVisibleSkill(false);
          setCurrentRowSkill(undefined);
        }}
        values={currentRowSkill}
      />
      <ReUpCreateCv
        listRequest={listRequest}
        modalVisible={createReUpdateModalCv}
        onSubmit={async (value, cb) => {
          const success = await handleAddJobRequest(value);
          history.push(`..${ROUTES.RECRUITMENT_JOB_REQUESTS_CANDIDATE}${value?.jobRequestId}`)
          if (success) {
            handleCreateReUpdateModalCv(false);
            if (actionRef.current && actionRef.current.reloadAndRest) {
              actionRef?.current?.reloadAndRest();
            }
            if (typeof cb === 'function') {
              cb();
            }
          }
          if (typeof cb === 'function') {
            cb();
          }
          return;
        }}
        onCancel={() => {
          handleCreateReUpdateModalCv(false);
          setCurrentCv(undefined)
        }}
        values={currentCv!}
      />
    </PageContainer>
  );
};
export default CVPage;

