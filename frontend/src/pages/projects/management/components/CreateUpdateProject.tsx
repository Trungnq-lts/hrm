import React, { useEffect, useState } from 'react';
import { useIntl, FormattedMessage } from 'umi';
import ProForm, {
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
  ProFormDateRangePicker,
  ProFormDigit,
} from '@ant-design/pro-form';
import { Modal, Form, Row, Col } from 'antd';
import { listCustomerIdAndName } from '@/services/lotus/customer';
import { statusProject, ContractProject } from '@/consts/project';
import { ProjectRoles, Roles } from '@/consts/roles';
export type FormValueType = {} & Partial<API.ProjectListItem>;

export type UpdateFormProps = {
  onCancel: () => void;
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  modalVisible: boolean;
  values?: Partial<API.ProjectListItem> | undefined;
  users: any;
  departments: any;
};

const CreateUpdateRequest: React.FC<UpdateFormProps> = ({
  modalVisible,
  onSubmit,
  onCancel,
  values,
  users,
  departments,
}) => {
  const intl = useIntl();
  const [form] = Form.useForm();
  const [customer, setCustomer] = useState<API.CustomerIdAndName>();

  useEffect(() => {
    async function fetchData() {
      const dataCustomerIdAndName = await listCustomerIdAndName();
      setCustomer(dataCustomerIdAndName);
    }
    fetchData();
  }, []);

  useEffect(() => {
    if (values?.id) {
      values.userProjects?.forEach((u) => {
        if ((u.roleInProject === ProjectRoles.PM)) {
          values.pmId = `${u.userId}`;
        }
      });
      form.setFieldsValue(values);
    } else {
      form.resetFields();
    }
  }, [form, values]);

  const fetchCustomer = (keywords: string) => {
    let rs: any = [];
      const res: any = customer;
      if (res && res.length > 0) {
        for (const r of res) {
          rs.push({label: r?.name || '', value: r?.id || 0});
        }
        if (keywords) {
          rs = rs.filter((rs: { label: string }) => rs?.label.toLocaleLowerCase().indexOf(keywords.toLocaleLowerCase()) !== -1);
        }
      }
    return rs;
  };
  
  const fetchUser = (keywords: string) => {
    let rs: any = [];
      const res: any = users;
      if (res && res.length > 0) {
        for (const r of res) {
          if (r?.roleId !== Roles.ADMIN && r?.roleId !== Roles.MEMBER) {
            rs.push({ label: r?.username || '', value: r?.id || 0 });
          }
        }
        if (keywords) {
          rs = rs.filter((rs: { label: string }) => rs.label.toLocaleLowerCase().indexOf(keywords.toLocaleLowerCase()) !== -1);
        }
      }
    return rs;
  };

  const fetchDepartment = () => {
    let rs: any = [];
    const data = departments?.data;
    data && data.length > 0 && data.map((r:any) => {
      rs.push({ label: `${r?.code} (${r?.company?.code})` || '', value: r?.id || '' });
    });
    return rs;
  };

  const okText = values?.id
    ? {
      id: 'pages.searchTable.updateForm.update',
      defaultMessage: 'Cập nhật',
    }
    : {
      id: 'pages.searchTable.updateForm.create',
      defaultMessage: 'Tạo mới',
    };

  const titleText = values?.id
    ? intl.formatMessage({
      id: 'pages.searchTable.createForm.updateProject',
      defaultMessage: 'Cập nhật dự án',
    })
    : intl.formatMessage({
      id: 'pages.searchTable.createForm.newProject',
      defaultMessage: 'Tạo dự án',
    });

  return (
    <Modal
      title={titleText}
      visible={modalVisible}
      forceRender={true}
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
        name="projectForm"
        submitter={false}
        autoFocusFirstInput
        form={form}
        onFinish={async (v: Record<string, any>) => {
          onSubmit(v as FormValueType, () => {
            form.resetFields();
          });
        }}
      >
        <Row gutter={{ sm: 40 }}>
          <Col span={12}>
            <ProFormText
              label={intl.formatMessage({
                id: 'pages.project.createUpdateForm.projectNameLabel',
                defaultMessage: 'Tên dự án',
              })}
              name="title"
              rules={[
                {
                  required: true,
                  message: (
                    <FormattedMessage
                      id="pages.project.createUpdateForm.projectNameRequired"
                      defaultMessage="Bạn cần điền trường này"
                    />
                  ),
                },
              ]}
            />
          </Col>

          <Col span={12}>
            <ProFormText
              label={intl.formatMessage({
                id: 'pages.project.createUpdateForm.projectCodeLabel',
                defaultMessage: 'Mã code dự án',
              })}
              name="code"
              rules={[
                {
                  required: true,
                  message: (
                    <FormattedMessage
                      id="pages.project.createUpdateForm.projectCodeRequired"
                      defaultMessage="Bạn cần điền trường này"
                    />
                  ),
                },
              ]}
            />
          </Col>
          <Col span={12}>
            <ProFormSelect.SearchSelect
              mode="single"
              name="customerId"
              label={intl.formatMessage({
                id: 'pages.project.createUpdateForm.selectCustomerLable',
                defaultMessage: 'Khách hàng',
              })}
              debounceTime={500}
              options={fetchCustomer('')}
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
            </Col>
            <Col span={12}>
            <ProFormSelect.SearchSelect
              mode="single"
              name="departmentId"
              label={intl.formatMessage({
                id: 'pages.project.createUpdateForm.selectDepartment',
                defaultMessage: 'Phòng ban',
              })}
              debounceTime={500}
              options={fetchDepartment()}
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
          </Col>
          <Col span={12}>
            <ProFormDateRangePicker
              fieldProps={{
                showNow: false,
                showSecond: false,
              }}
              name="dateRange"
              label={intl.formatMessage({
                id: 'pages.project.createUpdateForm.timeStartEndLable',
                defaultMessage: 'Thời gian bắt đầu - kết thúc',
              })}
              rules={[
                {
                  required: true,
                  message: (
                    <FormattedMessage
                      id="pages.request.createForm.requiredTimeLeave"
                      defaultMessage="Bạn cần chọn trường này"
                    />
                  ),
                },
              ]}
            />
          </Col>
          <Col span={12}>
            <ProFormSelect.SearchSelect
              mode="single"
              name="pmId"
              label="PM"
              debounceTime={500}
              options={fetchUser('')}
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
          </Col>
          {
            values && values?.id &&
            <Col span={12}>
              <ProFormSelect
                mode="single"
                name="status"
                label={intl.formatMessage({
                  id: 'pages.project.createUpdateForm.selectStatusLable',
                  defaultMessage: 'Trạng thái',
                })}
                options={statusProject}
                rules={[
                  {
                    required: true,
                    message: (
                      <FormattedMessage
                        id="pages.request.createForm.requiredSelectLeader"
                        defaultMessage="Bạn cần chọn trường này"
                      />
                    )
                  }
                ]}
              />
            </Col>
          }
          <Col span={12}>
            <ProFormDigit
              label="Estimation Effort"
              name={'estimationEffort'}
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
          </Col>
          <Col span={12}>
            <ProFormDigit
              label="Billable Effort"
              name={'billableEffort'}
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
          </Col>
          <Col span={12}>
          <ProFormSelect
                mode="single"
                name="contract"
                label={intl.formatMessage({
                  id: 'pages.project.createUpdateForm.selectContractProjectLabel',
                  defaultMessage: 'Hợp đồng dự án'
                })}
                options={ContractProject}
                rules={[
                  {
                    required: true,
                    message: (
                      <FormattedMessage
                        id="pages.request.createForm.requiredSelectLeader"
                        defaultMessage="Bạn cần chọn trường này"
                      />
                    )
                  }
                ]}
              />
          </Col>
          <Col span={24}>
            <ProFormTextArea
              fieldProps={{}}
              wrapperCol={{ span: 24 }}
              style={{ width: '100%' }}
              name="description"
              label={intl.formatMessage({
                id: 'pages.project.createUpdateForm.nodeLable',
                defaultMessage: 'Ghi chú',
              })}
              placeholder={intl.formatMessage({
                id: 'pages.request.createForm.contentLabel',
                defaultMessage: 'Nội dung',
              })}
            />
          </Col>
        </Row>
      </ProForm>
    </Modal>
  );
};

export default CreateUpdateRequest;
