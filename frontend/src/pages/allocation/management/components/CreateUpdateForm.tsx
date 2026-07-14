import React, { useEffect, useState } from 'react';
import { useIntl, FormattedMessage } from 'umi';
import ProForm, {
  ProFormDateRangePicker,
  ProFormSelect
} from '@ant-design/pro-form';
import { Modal, Form } from 'antd';
import { listProjectSelect, listUser } from '@/services/lotus/project';

export type FormValueType = {} & Partial<API.AllocationListItem>;

export type UpdateFormProps = {
  onCancel: () => void;
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  modalVisible: boolean;
  values?: Partial<API.AllocationListItem> | undefined;
};

const CreateUpdateRequest: React.FC<UpdateFormProps> = ({
  modalVisible,
  onSubmit,
  onCancel,
  values,
}) => {
  const intl = useIntl();
  const [form] = Form.useForm();

  useEffect(() => {
    if (values?.id) {
      form.setFieldsValue(values);
    } else {
      form.resetFields();
    }
  }, [form, values]);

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
        id: 'pages.allocations.createUpdateForm.updateAllocation',
        defaultMessage: 'Cập nhật allocation',
      })
    : intl.formatMessage({
        id: 'pages.allocations.createUpdateForm.createAllocation',
        defaultMessage: 'Tạo mới allocation',
      });

  //get user

  const [users, setUsers] = useState<() => Promise<API.UserList>>();
  const [project, setProjects] = useState<() => Promise<API.ProjectList>>();

  useEffect(() => {
    setUsers(listUser);
    setProjects(listProjectSelect);
  }, []);

  const fetchUser = async (keywords: string) => {
    let rs: any = [];
    const value = Promise.resolve(users);
    value.then((data: any) => {
      const res: any = data?.data;
      if (res && res.length > 0) {
        if (keywords) {
          for (const r of res) {
            rs.push({
              label: r?.username || '',
              value: r?.id || 0,
            });
          }
          rs = rs.filter(
            (rs: { label: string }) =>
              rs.label.toLocaleLowerCase().indexOf(keywords.toLocaleLowerCase()) !== -1,
          );
        } else {
          for (const r of res) {
            rs.push({
              label: r?.username || '',
              value: r?.id || 0,
            });
          }
        }
      }
    });
    return rs;
  };

  // get project
  const fetchProject = async (keywords: string) => {
    let rs: any = [];
    const value = Promise.resolve(project);
    value.then((data: any) => {
      const res: any = data?.data;
      if (res && res.length > 0) {
        if (keywords) {
          for (const r of res) {
            rs.push({
              label: r?.title || '',
              value: r?.id || 0,
            });
          }
          rs = rs.filter(
            (rs: { label: string }) =>
              rs.label.toLocaleLowerCase().indexOf(keywords.toLocaleLowerCase()) !== -1,
          );
        } else {
          for (const r of res) {
            rs.push({
              label: r?.title || '',
              value: r?.id || 0,
            });
          }
        }
      }
    });

    return rs;
  };

  return (
    <Modal
      title={titleText}
      visible={modalVisible}
      width="900px"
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
        name="customerForm"
        submitter={false}
        autoFocusFirstInput
        form={form}
        onFinish={async (v: Record<string, any>) => {
          onSubmit(v as FormValueType, () => {
            form.resetFields();
          });
        }}
      >
        <div style={{ display: 'flex', width: '100%' }}>
          {/* field left */}
          <Form.Item style={{ width: '100%' }} name="field-left">
            <div style={{ width: '90%' }}>
              <ProFormSelect.SearchSelect
                width={'lg'}
                mode="single"
                name="userId"
                label={'User'}
                debounceTime={500}
                request={async ({ keyWords = '' }) => {
                  return fetchUser(keyWords);
                }}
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

              {/* <ProFormDigit
                label={intl.formatMessage({
                  id: 'pages.allocations.table.workDays',
                  defaultMessage: 'Ngày làm việc',
                })}
                name="workDays"
                initialValue={22}
              /> */}
              <ProFormSelect
                width="sm"
                mode="single"
                name="effort"
                label={intl.formatMessage({
                  id: 'pages.allocations.table.effort',
                  defaultMessage: 'Effort',
                })}
                debounceTime={500}
                options={[...Array(10).keys()].map((_, index) => ({
                  value: (index + 1) / 10,
                  label: (index + 1) / 10,
                }))}
                rules={[
                  {
                    required: true,
                    message: (
                      <FormattedMessage
                        id="pages.request.createForm.requiredProjectLeader"
                        defaultMessage="Bạn cần chọn trường này"
                      />
                    ),
                  },
                ]}
              />
              {/* <ProFormDigit
                label={intl.formatMessage({
                  id: 'pages.allocations.table.otDays',
                  defaultMessage: 'Giờ OT',
                })}
                name="otDays"
                initialValue={0}
                hidden={true}
              /> */}
            </div>
          </Form.Item>
          {/* field right */}
          <Form.Item style={{ width: '100%' }} name="field-right">
            <div style={{ width: '90%' }}>
              <ProFormSelect.SearchSelect
                width={'lg'}
                mode="single"
                name="projectId"
                label={'Project'}
                debounceTime={500}
                request={async ({ keyWords = '' }) => {
                  return fetchProject(keyWords);
                }}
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

              <ProFormDateRangePicker
                width={'md'}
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
              {/* <ProFormDigit
                label={intl.formatMessage({
                  id: 'pages.allocations.table.actualDays',
                  defaultMessage: 'Ngày thực tế',
                })}
                name="actualDays"
                initialValue={11}
                hidden={true}
              /> */}
            </div>
          </Form.Item>
        </div>
      </ProForm>
    </Modal>
  );
};

export default CreateUpdateRequest;
