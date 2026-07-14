import React, { useEffect } from 'react';
import { useIntl, FormattedMessage } from 'umi';
import ProForm, { ProFormText } from '@ant-design/pro-form';
import { Modal, Form } from 'antd';

export type FormValueType = {} & Partial<API.Contract>;

export type UpdateFormProps = {
  onCancel: () => void;
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  modalVisible: boolean;
  values?: Partial<API.Contract> | undefined;
};

const CreateUpdateContract: React.FC<UpdateFormProps> = ({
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
      id: 'pages.contract.table.createUpdateForm.update',
      defaultMessage: 'Cập nhật hợp đồng',
    })
    : intl.formatMessage({
      id: 'pages.contract.table.createUpdateForm.create',
      defaultMessage: 'Tạo mới hợp đồng',
    });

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
            id: 'pages.contract.table.code',
            defaultMessage: 'Mã hợp đồng',
          })}
          rules={[
            {
              required: true,
              message: (
                <FormattedMessage
                  id="pages.contract.createUpdateForm.requiredCode"
                  defaultMessage="Bạn cần điền trường này"
                />
              ),
            },
            {
              max: 50,
              message: (
                <FormattedMessage
                  id="pages.contract.createUpdateForm.maxLength"
                  defaultMessage="Bạn không được nhập quá 50 ký tự!"
                />
              ),
            },
            {
              whitespace: true,
              message: (
                <FormattedMessage
                  id="pages.contract.createUpdateForm.notEmpty"
                  defaultMessage="Trường này không được để trống!"
                />
              ),
            },
          ]}
          name="code"
        />
        <ProFormText
          label={intl.formatMessage({
            id: 'pages.contract.table.name',
            defaultMessage: 'Tên hợp đồng',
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
                  id="pages.contract.createUpdateForm.maxLength"
                  defaultMessage="Bạn không được nhập quá 50 ký tự!"
                />
              ),
            },
            {
              whitespace: true,
              message: (
                <FormattedMessage
                  id="pages.contract.createUpdateForm.notEmpty"
                  defaultMessage="Trường này không được để trống!"
                />
              ),
            },
          ]}
        />
      </ProForm>
    </Modal>
  );
};

export default CreateUpdateContract;
