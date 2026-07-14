import React, { useEffect, useState } from 'react';
import { useModel } from 'umi';
import ProForm, {
  ProFormDatePicker,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-form';
import { Modal, Form } from 'antd';
import styles from '../index.style.less';
import { FormattedMessage, useIntl } from '@/.umi/plugin-locale/localeExports';
import access from '@/access';
import { TimekeepingErrorTypeSelect } from '@/consts/timekeeping-error';
import { searchUserById, searchUsers, userIdAndName } from '@/services/lotus/user';
import { listProjectSelect } from '@/services/lotus/project';
import { getCompany } from '@/services/lotus/company';
import { listDepartment } from '@/services/lotus/departments';
import { listErrorTimekeeping } from '@/services/lotus/timekeeping-errors';
export type FormValueType = {} & Partial<API.TimeKeepingErrorListItem>;
export type UpdateFormProps = {
  onCancel: () => void;
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  modalVisible: boolean;
  values?: Partial<API.TimeKeepingErrorListItem> | undefined;
};
const CreateRequestTimeKeeping: React.FC<UpdateFormProps> = ({
  modalVisible,
  onSubmit,
  onCancel,
  values,
}) => {
  const intl = useIntl();
  const [form] = Form.useForm();
  const { initialState } = useModel('@@initialState');
  const checkAccess = access(initialState);
  const [users, setUsers] = useState<API.UserIdAndName[]>([]);
  const [projectData, setProjectData] = useState<API.ProjectListItem[]>();
  const timekeepingErrorType = TimekeepingErrorTypeSelect.map(v => { return { value: v?.value, label: v?.text } })
  const [listCompany, setListCompany] = useState<API.Company[]>([]);
  const [selectDepartment, setSelectDepartment] = useState([]);
  const [departments, setDepartments] = useState<API.DepartmentList>();
  const [timeKeepingRequests, setTimeKeepingRequests] = useState<API.TimeKeepingErrorListItem[]>();
  useEffect(() => {
    async function fetchData() {
      const [projectData, listCompany, timeKeepingRequests ] = await Promise.all([listProjectSelect(), getCompany(), listErrorTimekeeping(),])
      setProjectData(projectData?.data);
      setListCompany(listCompany?.data || []);
      setTimeKeepingRequests(timeKeepingRequests?.data)
      
    }
    fetchData();
  }, [])

  useEffect(() => {
    async function fetchUserDepartmentAPI() {
      const dataUsers = await userIdAndName();
      setUsers(dataUsers);
      const dataDepartment = await listDepartment();
      setDepartments(dataDepartment);
    }
    fetchUserDepartmentAPI()
  }, [])
  const fetchDataDepartment = (e: any) => {
    const rs: any = [];
    const data = departments?.data;
    if (!data || data.length === 0) {
      return [];
    }
    for (const dp of data) {
      if (dp.company?.code === e) {
        rs.push({ label: dp?.code || '', value: dp?.code || '', job: dp?.name || '' });
      }
    }
    return rs;
  };
  const fetchUsers = () => {
    const rs: any = [];
    const dataUsers: any = users;
    if (!dataUsers || dataUsers.length === 0) {
      return [];
    }
    for (const user of dataUsers) {
      if (user !== null) {
        rs.push({ label: user?.username || '', value: user?.username });
      }
    }
    return rs;
  };
  const okText = values?.id
    ? { id: 'pages.searchTable.updateForm.update', defaultMessage: 'Cập nhật' }
    : { id: 'pages.searchTable.updateForm.create', defaultMessage: 'Khởi tạo yêu cầu sửa chấm công' };

  const titleText = values?.id
    ? intl.formatMessage({ id: 'pages.searchTable.updateForm.update', defaultMessage: 'Cập nhật' })
    : intl.formatMessage({ id: 'pages.timekeeping.requests.create', defaultMessage: 'Tạo yêu cầu sửa chấm công' });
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
          <Form.Item style={{ width: '100%' }} name="field-left">
            <div style={{ width: '90%' }}>
              <ProFormText
                label={intl.formatMessage({
                  id: "pages.timekeeping.username",
                  defaultMessage: "Tên nhân viên",
                })}
                name="username"
                initialValue={initialState?.currentUser?.username}
                disabled
              />
              <ProFormDatePicker
                fieldProps={{
                  style: { width: '100%' }
                }}
                name="time"
                label={intl.formatMessage({
                  id: 'pages.cv.createForm.createAt',
                  defaultMessage: 'Ngày nhập'
                })}
                rules={[
                  {
                    required: true,
                    message: (
                      <FormattedMessage
                        id="pages.request.createForm.requiredSelectLeader"
                        defaultMessage="Bạn cần chọn trường này"
                      />
                    ),
                  },
                ]}
              />
              <ProFormSelect
                hidden={!checkAccess?.updateManagerTimekeepingError}
                label={intl.formatHTMLMessage({
                  id: "pages.add-request.detail.company",
                  defaultMessage: 'Tên công ty'
                })}
                name="companyId"
                options={listCompany.map(company => ({ label: company.name, value: company.code }))}
                rules={[
                  {
                    message: (
                      <FormattedMessage
                        id="pages.request.createForm.requiredContent"
                        defaultMessage="Bạn cần điền trường này"
                      />
                    )
                  }
                ]}
                fieldProps={{
                  onChange: (e) => {
                    setSelectDepartment(fetchDataDepartment(e))
                  },
                }}
              />
            </div>
          </Form.Item>
          {/* field right */}
          <Form.Item style={{ width: '100%' }} name="field-right">
            <div style={{ width: '90%' }}>
              <ProFormSelect.SearchSelect
                debounceTime={500}
                mode="single"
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
                rules={[
                  {
                    required: true,
                    message: (
                      <FormattedMessage
                        id="pages.request.createForm.requiredSelectLeader"
                        defaultMessage="Bạn cần chọn trường này"
                      />
                    ),
                  },
                ]}
              />
              <ProFormSelect
                hidden={!checkAccess?.updateManagerTimekeepingError}
                name="department"
                options={selectDepartment}
                label={intl.formatMessage({
                  id: 'pages.add-request.detail.department',
                  defaultMessage: 'Phòng ban'
                })}
                rules={[
                  {
                    message: (
                      <FormattedMessage
                        id="pages.request.createForm.requiredProjectLeader"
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
          wrapperCol={{ span: 24 }}
          style={{ width: '100%' }}
          name="reason"
          label={intl.formatMessage({
            id: "pages.searchTable.timekeeping.reason",
            defaultMessage: "Lý do"
          })}
          placeholder={intl.formatMessage({
            id: 'pages.request.createForm.contentLabel',
            defaultMessage: 'Nội dung'
          })}
          rules={[
            {
              required: true,
              message: (
                <FormattedMessage
                  id="pages.request.createForm.requiredSelectLeader"
                  defaultMessage="Bạn cần chọn trường này"
                />
              ),
            },
          ]}
        />
      </ProForm>
    </Modal>
  );
};

export default CreateRequestTimeKeeping;
