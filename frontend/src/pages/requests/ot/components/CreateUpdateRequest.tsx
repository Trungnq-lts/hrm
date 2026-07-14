import React, { useEffect, useState } from 'react';
import { useModel } from 'umi';
import ProForm, {
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
  ProFormDateTimeRangePicker,
} from '@ant-design/pro-form';
import { Modal, Form } from 'antd';
import { listProjectSelect } from '@/services/lotus/project';
import styles from '../leave.less';
import { searchUserById } from '@/services/lotus/user';
import { ProjectRoles, Roles } from '@/consts/roles';
import { otRequestFrom, requestStatus } from '@/consts/request';
import moment from 'moment';
import { FormattedMessage, useIntl } from '@/.umi/plugin-locale/localeExports';
import { projectStatus } from '@/consts/project';
import access from '@/access';
import { formItemRule } from '@/utils/rules';


export type FormValueType = {} & Partial<API.RequestListItem>;

export type UpdateFormProps = {
  onCancel: () => void;
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  modalVisible: boolean;
  values?: Partial<API.RequestListItem> | undefined;
};

type Conformer = {
  conformerId: string;
  username: string | undefined;
};
const CreateUpdateRequest: React.FC<UpdateFormProps> = ({
  modalVisible,
  onSubmit,
  onCancel,
  values,
}) => {
  const intl = useIntl();
  const [form] = Form.useForm();
  const { initialState } = useModel('@@initialState');

  const [project, setProject] = useState<() => Promise<API.ProjectList>>();
  const [conformer, setConformer] = useState<Conformer>();
  const [disable, setDisable] = useState<boolean>();
  const checkAccess = access(initialState);

  useEffect(() => {
    setProject(listProjectSelect);
  }, []);

  useEffect(() => {
    if (values?.id) {
      let initConformer: Conformer = {
        conformerId: '',
        username: values.conformer?.username,
      };
      values.reasonId = values.reason?.content?.toString().replaceAll(' ', '_');
      setConformer(initConformer);
      form.setFieldsValue(values);
    } else {
      form.resetFields();
    }
    disableFields();
  }, [form, values]);

  const convertConformer = async (e: any) => {
    let conformer: Conformer = {
      conformerId: '',
      username: ''
    };
    const userProjects = e.userProjects;
    for (const user of userProjects) {
      if (user.roleInProject === ProjectRoles.PM) {
        conformer.conformerId = user.userId;
        break;
      }
    }
    const pmProject = await searchUserP(conformer.conformerId);
    conformer.username = pmProject.username;
    setConformer(conformer);
  };

  const searchUserP = async (id: string) => {
    const user = await searchUserById(id);
    return user;
  };

  const checkProjectUser = (userP: any) => {
    for (const u of userP) {
      if (initialState?.currentUser?.id === u?.userId) {
        return true;
      }
    }
    return false;
  };

  const fetchProject = async (keywords: string) => {
    let rs: any = [];
    const value = Promise.resolve(project);
    value.then((data: any) => {
      const res = data?.data;
      if (res && res.length > 0) {
        for (const r of res) {
          if (checkProjectUser(r?.userProjects)
            && !([projectStatus.CLOSED].includes(r?.status))
          ) {
            rs.push({ label: r?.title || '', value: r?.id || 0, userProjects: r?.userProjects });
          }
          if (initialState?.currentUser?.roleId
            && [Roles.ADMIN, Roles.MANAGER].includes(initialState?.currentUser?.roleId)
          ) {
            rs.push({ label: r?.title || '', value: r?.id || '', userProjects: r?.userProjects });
          }
        }
        if (keywords) {
          rs = rs.filter((rs: { label: String }) => rs.label.toLocaleLowerCase().indexOf(keywords.toLocaleLowerCase()) !== -1);
        }
      }
    });
    return rs;
  };

  const disableFields = () => {
    if ((initialState?.currentUser?.id === values?.user?.id && values && values?.status !== requestStatus.PENDING)
      || (!(initialState?.currentUser?.id === values?.user?.id) && values)
    ) {
      setDisable(true);
    } else {
      setDisable(false);
    }
  };

  const range = (start: number, end: number) => {
    const result = [];
    for (let i = start; i < end; i++) {
      if (i != 30) result.push(i);
    }
    return result;
  };

  const disabledDateTime = () => ({
    disabledMinutes: () => (range(1, 60)),
  });

  const okText = values?.id
    ? { id: 'pages.searchTable.updateForm.update', defaultMessage: 'Cập nhật' }
    : { id: 'pages.searchTable.updateForm.create', defaultMessage: 'Tạo mới' };

  const titleText = values?.id
    ? intl.formatMessage({ id: 'pages.searchTable.createForm.updateRequest', defaultMessage: 'Cập nhật dự án' })
    : intl.formatMessage({ id: 'pages.searchTable.createForm.newRequest', defaultMessage: 'Tạo dự án' });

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
      okButtonProps={{ disabled: disable }}
    >
      <ProForm
        name="requestForm"
        submitter={false}
        autoFocusFirstInput
        form={form}
        onFinish={async (v: Record<string, any>) => {
          setConformer(undefined);
          onSubmit(v as FormValueType, () => {
            form.resetFields();
          });
        }}
      >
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
              <ProFormDateTimeRangePicker
                disabled={disable}
                width={'md'}
                fieldProps={{
                  showNow: false,
                  showSecond: false,
                  disabledTime: disabledDateTime,
                  format: 'YYYY-MM-DD HH:mm',
                  showTime: {
                    format: 'HH:mm',
                    defaultValue: [
                      moment('00:00', 'HH:mm'),
                      moment('00:00', 'HH:mm')
                    ],
                    hideDisabledOptions: true
                  }
                }}
                name="dateRange"
                label={intl.formatMessage({
                  id: 'pages.request.createForm.timeLabel',
                  defaultMessage: 'Thời gian',
                })}
                rules={[
                  {
                    required: true,
                    message: (
                      <FormattedMessage
                        id="pages.request.createForm.requiredTimeLeave"
                        defaultMessage="Bạn cần chọn trường này"
                      />
                    )
                  }
                ]}
              />
            </div>
          </Form.Item>
          {/* field right */}
          <Form.Item style={{ width: '100%' }} name="field-right">
            <div style={{ width: '90%' }}>
              <ProFormSelect.SearchSelect
                allowClear={false}
                disabled={disable}
                fieldProps={{
                  onChange: (e: any) => {
                    convertConformer(e);
                  },
                }}
                mode="single"
                name="projectId"
                label={intl.formatMessage({
                  id: 'pages.request.createForm.selectProjectLabel',
                  defaultMessage: 'Select project',
                })}
                debounceTime={500}
                request={async ({ keyWords }) => {
                  return fetchProject(keyWords);
                }}
                rules={[
                  {
                    required: true,
                    message: (
                      <FormattedMessage
                        id="pages.request.createForm.requiredProjectLeader"
                        defaultMessage="Bạn cần chọn trường này"
                      />
                    )
                  }
                ]}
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
                options={otRequestFrom}
                name="reasonId"
                label={intl.formatMessage({
                  id: 'pages.request.createForm.requestLabel',
                  defaultMessage: 'Request',
                })}
                rules={[
                  {
                    required: true,
                    message: (
                      <FormattedMessage
                        id="pages.request.createForm.requiredSelectRequestType"
                        defaultMessage="Bạn cần chọn trường này"
                      />
                    )
                  }
                ]}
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
            defaultMessage: 'Nội dung'
          })}
          placeholder={intl.formatMessage({
            id: 'pages.request.createForm.contentLabel',
            defaultMessage: 'Nội dung'
          })}
          rules={[
            formItemRule.require(intl),
            formItemRule.maxLength(intl,255)
          ]}
        />
        {
          values && values?.note && <ProFormTextArea
            disabled={disable}
            wrapperCol={{ span: 24 }}
            style={{ width: '100%' }}
            name="note"
            label={intl.formatMessage({
              id: 'pages.request.createForm.noteReject',
              defaultMessage: 'Lý do hủy bỏ',
            })}
          />
        }

        {
          checkAccess?.timekeeping && 
          <div>
          <ProFormDateTimeRangePicker
                disabled={true}
                width={'lg'}
                fieldProps={{
                  showNow: false,
                  showSecond: false,

                }}
                name="keepingRange"
                label={intl.formatMessage({
                  id: 'pages.request.createForm.timeKeepingLabel',
                  defaultMessage: 'Thời gian chấm công',
                })}
                />
              {values?.id && values?.alertTimeKeeping &&
                <span style={{ color: 'red' }}>
                  <FormattedMessage
                    id='error.Time OT and Timekeeping is not correct'
                    defaultMessage='Cảnh báo : Thời gian OT và chấm công không khớp'
                  />
                </span>}  
          </div>
        }
      </ProForm>
    </Modal>
  );
};

export default CreateUpdateRequest;
