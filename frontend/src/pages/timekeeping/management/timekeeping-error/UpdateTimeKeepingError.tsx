import React, { useEffect, useState } from 'react';
import { useModel } from 'umi';
import ProForm, {
  ProFormRadio,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-form';
import { Modal, Form } from 'antd';
import styles from '../index.style.less';
import moment from 'moment';
import { FormattedMessage, useIntl } from '@/.umi/plugin-locale/localeExports';
import access from '@/access';
import { TimekeepingErrorReason, TimekeepingErrorReasonRadio, TimekeepingErrorStatus, TimekeepingErrorTimeType, TimekeepingErrorTypeSelect } from '@/consts/timekeeping-error';
import { userIdAndName } from '@/services/lotus/user';
import { formItemRule } from '@/utils/rules';

export type FormValueType = {} & Partial<API.TimeKeepingErrorListItem>;

export type UpdateFormProps = {
  onCancel: () => void;
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  modalVisible: boolean;
  values?: Partial<API.TimeKeepingErrorListItem> | undefined;
};

const ListReasonNeedContent = [
  TimekeepingErrorReason.LEADER_CONFIRM_FOR_WORK_REASON.toString(),
  TimekeepingErrorReason.WORK_REASON.toString(),
  TimekeepingErrorReason.ONSITE.toString(),
  TimekeepingErrorReason.FORGOT_FINGERPRINT_DOT.toString(),
]

const UpdateTimeKeepingError: React.FC<UpdateFormProps> = ({
  modalVisible,
  onSubmit,
  onCancel,
  values,
}) => {
  const intl = useIntl();
  const [form] = Form.useForm();
  const { initialState } = useModel('@@initialState');

  const [disable, setDisable] = useState<boolean>();
  const checkAccess = access(initialState);
  const [users, setUsers] = useState<API.UserIdAndName[]>();
  const [contentVisible, setContentVisible] = useState<boolean>(false);
  
  const timekeepingErrorType = TimekeepingErrorTypeSelect.map(v => { return { value: v?.value, label: v?.text } })

  let timekeepingErrorReasonRadioMap = new Map();
  for(const item of TimekeepingErrorReasonRadio){
    timekeepingErrorReasonRadioMap.set(`${item.key}`,item.value);
  }
  
  useEffect(() => {
    async function fetchUserAPI() {
      const dataUsers = await userIdAndName();
      setUsers(dataUsers);
    }
    fetchUserAPI();
  },[])

  useEffect(() => {
    if (values?.id) {
      const time = values?.time ? moment(values?.time as string).format(errorTimeType.get(values?.type)) : '-';
      values.time = time;
      const visible = !!(values && values?.reason && ListReasonNeedContent.includes(values.reason));
      setContentVisible(visible);
      form.setFieldsValue(values);
    } else {
      form.resetFields();
    }
    disableFields();
  }, [form, values]);

  const fetchUsers = () => {
    const rs: any = [];
    const dataUsers: any = users;
    if (dataUsers && dataUsers.length > 0) {
      for (const user of dataUsers) {
        if (user !== null) {
          rs.push({ label: user?.username || '', value: user?.username });
        }
      }
    }
    return rs;
  };

  const disableFields = () => {
    if ((values && initialState?.currentUser?.id === values?.userId && values?.leaderConfirm 
      && [TimekeepingErrorStatus.PENDING.toString(),TimekeepingErrorStatus.IGNORE.toString(),TimekeepingErrorStatus.RECORD.toString()].includes(values?.leaderConfirm))
      || (checkAccess?.updateManagerTimekeepingError && values)) {
      setDisable(false);
    } else {
      setDisable(true);
    }
  };


  let errorTimeType = new Map();
  for (const value of TimekeepingErrorTimeType) {
    errorTimeType.set(`${value?.errorType}`, value?.timeType)
  }
  const okText = values?.id
    ? { id: 'pages.searchTable.updateForm.update', defaultMessage: 'Cập nhật' }
    : { id: 'pages.searchTable.updateForm.create', defaultMessage: 'Tạo mới' };

  const titleText = values?.id
    ? intl.formatMessage({ id: 'pages.searchTable.timekeeping.update', defaultMessage: 'Cập nhật lỗi chấm công' })
    : "-";

  return (
    <Modal
      title={titleText}
      visible={modalVisible}
      width="800px"
      onCancel={() => {
        form.resetFields();
        onCancel();
      }}
      okText={intl.formatMessage(okText)}
      onOk={() => {
        form.submit();
      }}
      okButtonProps={{ disabled: disable }}
    >
      <ProForm
        name="requestForm"
        submitter={false}
        autoFocusFirstInput
        form={form}
        onFinish={async (v: Record<string, any>) => {
          onSubmit(v as FormValueType, () => {
            form.resetFields();
          });
        }}
      >
        <div className={styles.display}>
          {/* field left */}
          <Form.Item style={{ width: '100%' }} name="field-left" >
            <div style={{ width: '90%' }}>
              <ProFormText
                label={intl.formatMessage({
                  id: "pages.searchTable.timekeeping.account",
                  defaultMessage: "Tên đăng nhập",
                })}
                name="username"
                disabled
              />
              <ProFormText
                disabled={true}
                width={'md'}
                name="time"
                label={intl.formatMessage({
                  id: "pages.searchTable.timekeeping.time",
                  defaultMessage: "Thời gian"
                })}
              />
            </div>
          </Form.Item>
          {/* field right */}
          <Form.Item style={{ width: '100%' }} name="field-right">
            <div style={{ width: '90%' }}>
              <ProFormSelect.SearchSelect
                debounceTime={500}
                mode="single"
                disabled={true}
                allowClear={false}
                placeholder={intl.formatMessage({
                  id: 'pages.request.createForm.selectRequestTypeLabel',
                  defaultMessage: 'Vui lòng chọn',
                })}
                options={timekeepingErrorType}
                name="type"
                label={intl.formatMessage({
                  id: "pages.searchTable.timekeeping.errorType",
                  defaultMessage: "Loại lỗi"
                })}
                
              />
              <ProFormText
                disabled={true}
                name="user.manager"
                initialValue={values?.user?.manager ?? ''}
                label={intl.formatMessage({
                  id: "pages.searchTable.timekeeping.manager",
                  defaultMessage: "Manager"
                })}
              />
            </div>
          </Form.Item>
        </div>
        <ProFormRadio.Group
          name="reason"
          initialValue={false}
          label={intl.formatMessage({
            id: "pages.searchTable.timekeeping.reason",
            defaultMessage: "Lý do"
          })}
          layout={'vertical'}
          options={timekeepingErrorReasonRadioMap.get(values?.type)}
          fieldProps={{
            onChange(e) {
              setContentVisible(ListReasonNeedContent.includes(e.target.value))
            },
          }}
          disabled={!((values && values?.leaderConfirm
            && values?.username?.toLocaleLowerCase() === initialState?.currentUser?.username?.toLocaleLowerCase()
            && [TimekeepingErrorStatus.PENDING.toString(),TimekeepingErrorStatus.IGNORE.toString(),TimekeepingErrorStatus.RECORD.toString()].includes(values?.leaderConfirm)) || checkAccess?.updateAllReasonTimekeepingError)}
            rules={[formItemRule.require(intl)]}
        />
        {
          contentVisible && <ProFormTextArea
            disabled={!(values && values?.leaderConfirm
              && values?.username?.toLocaleLowerCase() === initialState?.currentUser?.username?.toLocaleLowerCase()
              && [TimekeepingErrorStatus.PENDING.toString(),TimekeepingErrorStatus.IGNORE.toString(),TimekeepingErrorStatus.RECORD.toString()].includes(values?.leaderConfirm))}
            wrapperCol={{ span: 24 }}
            style={{ width: '100%' }}
            name="content"
            label={intl.formatMessage({
              id: 'pages.searchTable.timekeeping.content',
              defaultMessage: 'Nội dung',
            })}
            rules={[
              formItemRule.require(intl),
              formItemRule.maxLength(intl,255),
              formItemRule.notEmpty(intl)
            ]}
          />
        }
        {
          values && values?.adminNote && <ProFormTextArea
            disabled={true}
            wrapperCol={{ span: 24 }}
            style={{ width: '100%' }}
            name="adminNote"
            label={intl.formatMessage({
              id: 'pages.request.createForm.noteReject',
              defaultMessage: 'Lý do reject',
            })}
          />
        }
      </ProForm>
    </Modal>
  );
};

export default UpdateTimeKeepingError;
