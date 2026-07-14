import { requestStatus } from '@/consts/request';
import { getMyProject } from '@/services/lotus/project';
import { formItemRule } from '@/utils/rules';
import { getToken } from '@/utils/token';
import ProForm, {
  ProFormDateRangePicker, ProFormSelect,
  ProFormText,
  ProFormTextArea, ProFormUploadButton
} from '@ant-design/pro-form';
import { Form, Modal } from 'antd';
import React, { useEffect, useState } from 'react';
import { useIntl, useModel } from 'umi';
import styles from '../leave.less';
export type FormValueType = {} & Partial<API.RequestListItem>;
export type UpdateFormProps = {
  onCancel: () => void;
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  modalVisible: boolean;
  values?: Partial<API.RequestListItem> | undefined;
  reasonLeave: API.ReasonListItem[];
  listProjects?: API.ProjectListItem[]
};

type Conformer = {
  conformerId: string;
  username: string | undefined;
};

const SPECIAL_LEAVE = ['FROM_THREE_TO_SEVEN_AGE_MATERNITY_LEAVE', 'SICK_LEAVE', 'MATERNITY_LEAVE', 'ENGAGEMENT_LEAVE', 'LESS_THAN_THREE_AGE_MATERNITY_LEAVE', 'ENGAGEMENT_LEAVE', 'COMPASSIONATE_LEAVE']
const CreateUpdateRequest: React.FC<UpdateFormProps> = ({
  modalVisible,
  onSubmit,
  onCancel,
  values,
  reasonLeave,
}) => {
  const intl = useIntl();
  const [form] = Form.useForm();
  const { initialState } = useModel('@@initialState');

  const authData = getToken();
  const token = authData.accessToken;
  const authHeader = `Bearer ${token}`;

  const [conformer, setConformer] = useState<Conformer>();
  const [disable, setDisable] = useState<boolean>();
  const [AllowShowUpload, setAllowShowUpload] = useState('');
  const [projects, setProjects] = useState<API.ProjectListItem[]>([])

  const partialDays = [
    {
      value: 'MORNING',
      label: `${intl.formatMessage({
        id: 'pages.request.createForm.morningLabel',
        defaultMessage: 'Buổi sáng',
      })}`,
    },
    {
      value: 'AFTERNOON',
      label: `${intl.formatMessage({
        id: 'pages.request.createForm.afternoonLabel',
        defaultMessage: 'Buổi chiều',
      })}`,
    },
    {
      value: 'FULL_DAY',
      label: `${intl.formatMessage({
        id: 'pages.request.createForm.allDayLabel',
        defaultMessage: 'Cả ngày',
      })}`,
    },
  ];

  useEffect(() => {
    if (values?.id) {
      let initConformer: Conformer = {
        conformerId: values?.conformerId || '',
        username: values.conformer?.username,
      };
      setConformer(initConformer);
      form.setFieldsValue(values);
    } else {
      form.resetFields();
    }
    disableFields();
  }, [form, values]);

  useEffect(() => {
    if (values && values.startAt && values.endAt) {
      getMyProject({ startAt: values?.startAt, endAt: values?.endAt }).then(data => {
        const currentProject = { ...values?.project, pm: { username: values?.conformer?.username, id: values?.conformerId } }
        if (!data?.data?.some(project => project.id === currentProject.id)) {
          data?.data?.push(currentProject)
        }
        setProjects(data?.data || [])
      })
    } else {
      getMyProject().then(data => {
        setProjects(data?.data || [])
      })
    }

  }, [values])
  const disableFields = () => {
    if (
      (initialState?.currentUser?.id === values?.user?.id &&
        values &&
        values?.status !== requestStatus.PENDING) ||
      (!(initialState?.currentUser?.id === values?.user?.id) && values)
    ) {
      setDisable(true);
    } else {
      setDisable(false);
    }
  };

  const okText = values?.id
    ? { id: 'pages.searchTable.updateForm.update', defaultMessage: 'Cập nhật' }
    : { id: 'pages.searchTable.updateForm.create', defaultMessage: 'Tạo mới' };

  const titleText = values?.id
    ? intl.formatMessage({
      id: 'pages.searchTable.createForm.updateRequest',
      defaultMessage: 'Cập nhật dự án',
    })
    : intl.formatMessage({
      id: 'pages.searchTable.createForm.newRequest',
      defaultMessage: 'Tạo dự án',
    });

  return (
    <Modal
      title={titleText}
      visible={modalVisible}
      width="800px"
      onCancel={() => {
        setConformer(undefined);
        form.resetFields();
        onCancel();
      }}
      okText={intl.formatMessage(okText)}
      onOk={() => {
        form.submit();
      }}
      okButtonProps={{ disabled: disable }}>
      <ProForm
        name="requestForm"
        submitter={false}
        autoFocusFirstInput
        form={form}
        onFinish={async (v: Record<string, any>) => {
          v.conformerId = conformer?.conformerId;
          onSubmit(v as FormValueType, () => {
            setConformer(undefined);
            form.resetFields();
          });
        }}>
        <div className={styles.display}>
          {/* field left */}
          <Form.Item style={{ width: '100%' }} name="field-left">
            <div style={{ width: '90%' }}>
              <ProFormText
                initialValue={initialState?.currentUser?.username}
                label={intl.formatMessage({
                  id: 'pages.searchTable.updateForm.user.usernameLabel',
                  defaultMessage: 'Username',
                })}
                name="userId"
                disabled
              />
              <ProFormText
                disabled
                fieldProps={{
                  value: `${conformer ? conformer.username : ''}`,
                }}
                name="conformerId"
                label={intl.formatMessage({
                  id: 'pages.request.createForm.selectLeaderLabel',
                  defaultMessage: 'Select leader',
                })}
              />
              <ProFormDateRangePicker
                disabled={disable}
                width={'md'}
                name="dateRange"
                label={intl.formatMessage({
                  id: 'pages.request.createForm.timeLabel',
                  defaultMessage: 'Thời gian',
                })}
                rules={[formItemRule.require(intl)]}
              />
            </div>
          </Form.Item>
          {/* field right */}
          <Form.Item style={{ width: '100%' }} name="field-right">
            <div style={{ width: '90%' }}>
              <ProFormSelect.SearchSelect
                disabled={disable}
                allowClear={false}
                fieldProps={{
                  onChange: (e: any) => {
                    setConformer({ username: e?.pm?.username, conformerId: e?.pm?.id })
                  },
                }}
                mode="single"
                name="projectId"
                label={intl.formatMessage({
                  id: 'pages.request.createForm.selectProjectLabel',
                  defaultMessage: 'Select project',
                })}
                debounceTime={500}
                options={projects?.map(project => ({ label: project?.title, value: project?.id, pm: project?.pm }))}
                rules={[formItemRule.require(intl)]}
              />
              <ProFormSelect.SearchSelect
                debounceTime={500}
                mode="single"
                disabled={disable}
                allowClear={false}
                placeholder={intl.formatMessage({
                  id: 'pages.request.createForm.selectRequestTypeLabel',
                  defaultMessage: 'Vui lòng chọn',
                })}
                options={reasonLeave?.map(reason => ({ label: reason?.title, value: reason?.id, code: reason?.code }))}
                fieldProps={{
                  onChange: (value: any) => setAllowShowUpload(value?.code),
                }}
                name="reasonId"
                label={intl.formatMessage({
                  id: 'pages.request.createForm.requestLabel',
                  defaultMessage: 'Request',
                })}
                rules={[formItemRule.require(intl)]}
              />
              <ProFormSelect
                disabled={disable}
                allowClear={false}
                placeholder={intl.formatMessage({
                  id: 'pages.request.createForm.selectRequestTypeLabel',
                  defaultMessage: 'Vui lòng chọn',
                })}
                options={partialDays}
                name="partialDay"
                label={intl.formatMessage({
                  id: 'pages.request.createForm.partialLable',
                  defaultMessage: 'Buổi',
                })}
                rules={[formItemRule.require(intl)]}
              />
            </div>
          </Form.Item>
        </div>
        <ProFormTextArea
          disabled={disable}
          wrapperCol={{ span: 24 }}
          style={{ width: '100%' }}
          name="content"
          label={intl.formatMessage({
            id: 'pages.request.createForm.contentLabel',
            defaultMessage: 'Nội dung',
          })}
          placeholder={intl.formatMessage({
            id: 'pages.request.createForm.contentLabel',
            defaultMessage: 'Nội dung',
          })}
          rules={[formItemRule.maxLength(intl, 255)]}
        />
        {SPECIAL_LEAVE.includes(AllowShowUpload) ? (
          <ProFormUploadButton
            disabled={[requestStatus.APPROVED, requestStatus.REJECTED].includes(values?.status!)}
            title="upload"
            name="files"
            label="Upload"
            max={5}
            fieldProps={{
              multiple: true,
              name: 'file',
              listType: 'picture-card',
              headers: { Authorization: authHeader },
            }}
            action={`${API_URL}/files/upload/leave`}
            extra="select file png/jpeg/jpg and pdf (max.5)"
          />
        ) : (
          <div style={{ height: '190px' }}></div>
        )}
      </ProForm>
    </Modal>
  );
};

export default CreateUpdateRequest;
