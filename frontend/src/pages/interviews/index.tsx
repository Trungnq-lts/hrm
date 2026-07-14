import CreateAddNewInterviews from "./components/CreateAddNewInterviews";
import {
  addInterviews,
  fetchTotalEmployeeInProject,
  interviewsListParams,
  updateInterviews,
} from '@/services/lotus/interviews';
import { convertCreate, convertCreateUpdate } from './helper'
import { PlusOutlined } from '@ant-design/icons';
import { Button, message } from 'antd';
import React, { useState, useEffect, useRef } from 'react';
import { useIntl, FormattedMessage, useModel, history } from 'umi';
import PagingTotal from '../users/components/PagingTotal';
import { PageContainer } from '@ant-design/pro-layout';
import type { ActionType } from '@ant-design/pro-table';
import ProTable from '@ant-design/pro-table';
import access from '@/access';
import { PAGE_SIZE } from '@/utils/consts';
import { configColumns } from "./columns";
import { listCVs } from '@/services/lotus/cv';
import type { ResponseError } from 'umi-request';
import CreateUpdateInterviews from "./components/CreateUpdateInterviews";
import SendMail from "./components/sendmail";
import { ROUTES } from "@/consts/route";

export type FormValueType = {} & Partial<API.InterviewCreateForm>;
export type UpdateFormProps = {
  onCancel: () => void;
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  modalVisible: boolean;
  values?: Partial<API.InterviewCreateForm> | undefined;
  valueSendmail: FormValueType|undefined;
};
const listInterviews: React.FC<UpdateFormProps> = ({
  modalVisible,
  onSubmit,
  onCancel,
  values,
  valueSendmail
}) => {
  const { initialState } = useModel('@@initialState');
  const checkAccess = access(initialState);
  const intl = useIntl();
  const [createUpdateModalVisible, handleCreateUpdateModalVisible] = useState<boolean>(false);
  const actionRef = useRef<ActionType>();
  const [currentRow, setCurrentRow] = useState<API.InterviewListItem>();
  const [cvs, setCvs] = useState<API.CvList>();
  const [totalEmployee, setTotalEmployee] = useState<() => Promise<API.InterviewListItem>>();
  const [dataInterview, setDataInterview] = useState<API.InterviewListItem>();
  const [createAddModalVisible, handleAddUpdateModalVisible] = useState<boolean>(false);
  const [sendMail, setSendMail] = useState<boolean>(false)
  const [listData, setListData] = useState<{name:string,job:string,date?:string}>({
    name:"",job:"",date:""
  });
  const [props,setProps] = useState<FormValueType>({})
  useEffect(() => {
    setTotalEmployee(fetchTotalEmployeeInProject);
  }, []);

  useEffect(() => {
    async function fetchUsersAPI() {
      const dataCvs = await listCVs();
      setCvs(dataCvs);
    }
    fetchUsersAPI();
  }, []);

  const fetchTotalEmployee = () => {
    let rs: { id?: string, total?: number }[] = [];
    const value = Promise.resolve(totalEmployee);
    value.then((data: any) => {
      if (data && data.length > 0) {
        for (const r of data) {
          rs.push({ id: r?.id || '', total: r?.total || 0 });
        }
      }
    })
    return rs;
  };
  const fetchCvs = () => {
    const rs: any = [];
    const dataCvs: any = cvs?.data;
    if (dataCvs && dataCvs?.length > 0) {
      for (const cv of dataCvs) {
        if (cv !== null) rs.push({ name: cv?.name || '', id: cv?.id || '', email: cv?.email });
      }
    }
    return rs;
  };
  const handleAddInterviews = async (values: API.InterviewListItem) => {
    const candidates = fetchCvs();
    const emailCan = candidates?.find((v: any) => v?.id === values?.cvId)?.email;
    const name = candidates?.find((v: any) => v?.id === values?.cvId)?.name;
    const dateTime = values.date;
    if(dateTime){
      const [date,time] = dateTime.split(' ');
    }
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.creating',
        defaultMessage: 'Đang tạo....',
      }),
    );
    return await addInterviews(convertCreate(values))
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
  const dataTotalEmployee = fetchTotalEmployee();
  const columns = configColumns({
    onUpdate: (e: API.InterviewListItem) => {
      handleCreateUpdateModalVisible(true);
      setCurrentRow(e);
      setDataInterview(e);
    },
    checkAccess,
    fetchTotalEmployee: dataTotalEmployee,
  });
  const handleUpdate = async (fields:  API.InterviewUpdateListItem, id?: string) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.updateing', defaultMessage: 'Đang cập nhật....' }));
    try {
      await updateInterviews(convertCreateUpdate(fields), id);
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
  return (
    <PageContainer>
      <ProTable<API.InterviewListItem, API.InterviewQueryParams >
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
        search={{ labelWidth: 210 }}
        toolBarRender={() => [
          <Button
            type="primary"
            key="primary"
            onClick={() => { handleAddUpdateModalVisible(true); }}
            disabled={!checkAccess.createInterview}>
            <PlusOutlined /> 
            <FormattedMessage id="pages.searchTable.new" defaultMessage="New" />
          </Button>
        ]}
        request={interviewsListParams}
        columns={columns}
      />
      <CreateAddNewInterviews
        modalVisible={createAddModalVisible}
        props={valueSendmail}
        onSubmit={async (values, cb) => {
          setProps(values);
          cb();
        } }
        onSendMail={(name: string, job: string, date?: string) => {
          setSendMail(true);
          setListData({ name, job, date });
        }}
        onCancel={() => {
          handleAddUpdateModalVisible(false);
          setCurrentRow(undefined);
        }}
        values={currentRow}
      />
      <CreateUpdateInterviews
         dataInterview={dataInterview}
         modalVisible={createUpdateModalVisible}
         onSubmit={async (value, cb) => {
          if (!currentRow || !currentRow?.id) {
              const success = await handleUpdate(value,currentRow?.id);
              if (success) {
                  handleCreateUpdateModalVisible(false);
                  history.push(ROUTES.RECRUITMENT_INTERVIEWS);
                  if (actionRef.current && actionRef.current.reloadAndRest) {
                      actionRef?.current?.reloadAndRest();
                  }
                  if (typeof cb === 'function') {
                      cb();
                  }
              }
              return;
          }
          const success = await handleUpdate(value,currentRow.id);
          if (success) {
              handleCreateUpdateModalVisible(false);
              history.push(ROUTES.RECRUITMENT_INTERVIEWS);
              if (actionRef.current && actionRef.current.reloadAndRest) {
                  actionRef?.current?.reloadAndRest();
              }
              if (typeof cb === 'function') {
                  cb();
              }
          }}}
         onCancel={() => {
           handleCreateUpdateModalVisible(false);
           setCurrentRow(undefined);
         }}
         values={currentRow}
      />
       <SendMail
            props={props}
            listData={listData}
            modalVisible={sendMail}
            onSubmit={async (value, cb) => {
              const success = await handleAddInterviews(value);
              if (success) {
                setSendMail(false);
                handleAddUpdateModalVisible(false);
                if (typeof cb === 'function')
                  cb();
              }}}
            onCancel={() => {
            setSendMail(false);
            } } />
    </PageContainer>
  )
}
export default listInterviews