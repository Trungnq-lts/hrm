import { ProjectRoles, Roles } from '@/consts/roles';
import ProForm, {
  ProFormDateRangePicker,
  ProFormDigit,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-form';
import { Col, Form, message, Row } from 'antd';
import { useEffect, useState } from 'react';
import { FormattedMessage, useIntl, useModel } from 'umi';
import { FormValueType } from '../../management/components/CreateUpdateProject';
import { ContractProject, statusProject } from '@/consts/project';
import { updateProject } from '@/services/lotus/project';
import { listCustomerIdAndName } from '@/services/lotus/customer';
import { PageContainer } from '@ant-design/pro-components';
import { convertDataCreateUpdate } from '../../management/helper';
import access from '@/access';
import { getListDepartment } from '@/services/lotus/departments';
import { UserSelectItem } from '..';
type GeneralTabProps = {
  data: Partial<API.ProjectListItem>;
  users: UserSelectItem[];
};
const GeneralTab = ({ data, users }: GeneralTabProps) => {
  const intl = useIntl();
  const [form] = Form.useForm();
  const [customer, setCustomer] = useState<API.CustomerIdAndName>();
  const [departments, setDepartment] = useState<API.DepartmentList>();
  const { initialState } = useModel('@@initialState');
  const checkAccess = access(initialState);

  const onFinish = async (fields: FormValueType) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.updateing',
        defaultMessage: 'Đang tạo....',
      }),
    );
    try {
      await updateProject(convertDataCreateUpdate(fields), data.id);
      hide();
      message.success(
        intl.formatMessage({
          id: 'component.message.updated',
          defaultMessage: 'Cập nhật thành công!',
        }),
      );
      return true;
    } catch (error) {
      hide();
      message.error(
        intl.formatMessage({
          id: 'component.message.updatedError',
          defaultMessage: 'Cập nhật bị lỗi. Xin thử lại!',
        }),
      );
      console.log(error);
      return false;
    }
  };
  useEffect(() => {
    if (data?.id) {
      data.userProjects?.forEach((u) => {
        // lưu ý bug PM
        if (u.roleInProject == ProjectRoles.PM) {
          data.pmId = `${u.userId}`;
        }
      });

      data.dateRange = [data.startAt, data.endAt];
      form.setFieldsValue(data);
    } else {
      form.resetFields();
    }
  }, [form, data]);
  useEffect(() => {
    async function fetchData() {
      const [dataCustomerIdAndName, dataDepartments] = await Promise.all([listCustomerIdAndName(), getListDepartment()])
      setCustomer(dataCustomerIdAndName);
      setDepartment(dataDepartments);
      }
      fetchData();
  }, []);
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

  const fetchDepartment = () => {
    let rs: any = [];
    const data = departments?.data;
    data && data.length > 0 && data.map(r => {
      rs.push({ label: `${r?.code} (${r?.company?.code})` || '', value: r?.id || '' });
    });
    return rs;
  };

  return (
    <PageContainer>
      <ProForm
        name="projectForm"
        autoFocusFirstInput
        submitter={(checkAccess?.createProject && checkAccess.updateProject) && {}}
        form={form}
        onFinish={async (v: Record<string, any>) => {
          onFinish(v);
        }}
      >
        <Row gutter={{ sm: 40 }}>
          <Col span={8}>
            <ProFormText
              width={'xl'}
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
              disabled={!(checkAccess?.createProject && checkAccess.updateProject)}
            />
          </Col>

          <Col span={8}>
            <ProFormText
              width={'xl'}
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
              disabled={!(checkAccess?.createProject && checkAccess.updateProject)}
            />
          </Col>
          <Col span={8}>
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
              disabled={!(checkAccess?.createProject && checkAccess.updateProject)}
            />
          </Col>
          <Col span={8}>
            <ProFormDateRangePicker
              width={'xl'}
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
              disabled={!(checkAccess?.createProject && checkAccess.updateProject)}
            />
          </Col>
          <Col span={8}>
            <ProFormSelect.SearchSelect
              width={'xl'}
              mode="single"
              name="pmId"
              label="PM"
              debounceTime={500}
              options={users}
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
              disabled={!(checkAccess?.createProject && checkAccess.updateProject)}
            />
          </Col>
          <Col span={8}>
            <Row gutter={{ md: 20 }}>
              <Col span={12}>
                <ProFormDigit
                  width={'md'}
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
                  disabled={!(checkAccess?.createProject && checkAccess.updateProject)}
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
                  disabled={!(checkAccess?.createProject && checkAccess.updateProject)}
                />
              </Col>
            </Row>
          </Col>
          <Col span={8}>
            <ProFormSelect
              width={'xl'}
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
                  ),
                },
              ]}
              disabled={!(checkAccess?.createProject && checkAccess.updateProject)}
            />
          </Col>
          <Col span={8}>
            <ProFormSelect
              mode="single"
              name="contract"
              label={intl.formatMessage({
                id: 'pages.project.createUpdateForm.selectStatusLable',
                defaultMessage: 'Trạng thái',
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
              disabled={!(checkAccess?.createProject && checkAccess.updateProject)}
            />
          </Col>
          <Col span={8}>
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
              disabled={!(checkAccess?.createProject && checkAccess.updateProject)}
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
              // width="lg"
              placeholder={intl.formatMessage({
                id: 'pages.request.createForm.contentLabel',
                defaultMessage: 'Nội dung',
              })}
              disabled={!(checkAccess?.createProject && checkAccess.updateProject)}
            />
          </Col>
        </Row>
      </ProForm>
    </PageContainer>
  );
};
export default GeneralTab;
