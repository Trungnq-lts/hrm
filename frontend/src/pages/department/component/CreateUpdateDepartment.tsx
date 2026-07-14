import React, { useEffect, useState } from 'react';
import { useIntl, FormattedMessage } from 'umi';
import ProForm, { ProFormSelect, ProFormText } from '@ant-design/pro-form';
import { Modal, Form } from 'antd';
import { getCompany } from '@/services/lotus/company';

export type FormValueType = {} & Partial<API.Department>;

export type UpdateFormProps = {
  onCancel: () => void;
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  modalVisible: boolean;
  values?: Partial<API.Department> | undefined;
};

const CreateUpdateDepartment: React.FC<UpdateFormProps> = ({
  modalVisible,
  onSubmit,
  onCancel,
  values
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

  const okText = {
    id: values?.id ? 'pages.searchTable.updateForm.update' : 'pages.searchTable.updateForm.create',
    defaultMessage: values?.id ? 'Cập nhật' : 'Tạo mới',
  }

  const titleText = intl.formatMessage({
    id: values?.id ? 'pages.department.table.createUpdateForm.update' : 'pages.department.table.createUpdateForm.create',
    defaultMessage: values?.id ? 'Cập nhật phòng ban' : 'Tạo mới phòng ban',
  })



  const [listData, setListData] = useState([]);
  useEffect(() => {
    Promise.resolve(getCompany()).then((data: any) => {
      setListData(data?.data.map((d: any) => {
        return { label: d?.name || '', value: d?.id || '' }
      }));
    })
  }, []);

  return (
    <Modal
      title={titleText}
      visible={modalVisible}
      width="400px"
      onCancel={() => {
        form.resetFields();
        onCancel();
      }}
      okText={intl.formatMessage(okText)}
      onOk={() => {
        form.submit();
      }}>
      <ProForm
        name="customerForm"
        submitter={false}
        autoFocusFirstInput
        form={form}
        onFinish={async (v: Record<string, any>) => {
          onSubmit(v as FormValueType, () => {
            form.resetFields();
          });
        }}>
        <ProFormText
          fieldProps={{}}
          label={intl.formatMessage({
            id: 'pages.department.table.code',
            defaultMessage: 'Mã phòng ban',
          })}
          rules={[
            {
              required: true,
              message: (
                <FormattedMessage
                  id="pages.customer.createUpdateForm.requiredCode"
                  defaultMessage="Bạn cần điền trường này"
                />
              ),
            },
            {
              max: 50,
              message: (
                <FormattedMessage
                  id="pages.department.createUpdateForm.maxLength"
                  defaultMessage="Bạn không được nhập quá 50 ký tự!"
                />
              ),
            },
            {
              whitespace: true,
              message: (
                <FormattedMessage
                  id="pages.department.createUpdateForm.notEmpty"
                  defaultMessage="Trường này không được để trống!"
                />
              ),
            },
          ]}
          name="code"
        />
        <ProFormText
          label={intl.formatMessage({
            id: 'pages.department.table.name',
            defaultMessage: 'Tên phòng ban',
          })}
          name="name"
          rules={[
            {
              required: true,
              message: (
                <FormattedMessage
                  id="pages.customer.createUpdateForm.requiredCode"
                  defaultMessage="Bạn cần điền trường này"
                />
              ),
            },
            {
              max: 50,
              message: (
                <FormattedMessage
                  id="pages.department.createUpdateForm.maxLength"
                  defaultMessage="Bạn không được nhập quá 50 ký tự!"
                />
              ),
            },
            {
              whitespace: true,
              message: (
                <FormattedMessage
                  id="pages.department.createUpdateForm.notEmpty"
                  defaultMessage="Trường này không được để trống!"
                />
              ),
            },
          ]}
        />
        <ProFormSelect
          mode='single'
          name='companyId'
          label='Company'
          options={listData}
          rules={[
            {
              required: true,
              message: (
                <FormattedMessage
                  id="pages.searchTable.updateForm.requiredSelect"
                  defaultMessage="Bạn cần chọn trường này"
                />
              ),
            },
          ]}
          disabled={values && true}
        >
        </ProFormSelect>
      </ProForm>
    </Modal>
  );
};

export default CreateUpdateDepartment;
