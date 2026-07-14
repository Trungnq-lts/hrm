import React, { useEffect,  } from 'react';
import { useIntl, FormattedMessage } from 'umi';
import ProForm, { ProFormText } from '@ant-design/pro-form';
import { Modal, Form } from 'antd';

export type FormValueType = {} & Partial<API.Company>;

export type UpdateFormProps = {
  onCancel: () => void;
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  modalVisible: boolean;
  values?: Partial<API.Company> | undefined;
};

const CreateUpdateCompany: React.FC<UpdateFormProps> = ({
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
      id: 'pages.company.table.createUpdateForm.update',
      defaultMessage: 'Cập nhật phòng ban',
    })
    : intl.formatMessage({
      id: 'pages.company.table.createUpdateForm.create',
      defaultMessage: 'Tạo mới phòng ban',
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
            id: 'pages.company.table.code',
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
                  id="pages.company.createUpdateForm.maxLength"
                  defaultMessage="Bạn không được nhập quá 50 ký tự!"
                />
              ),
            },
            {
              whitespace: true,
              message: (
                <FormattedMessage
                  id="pages.company.createUpdateForm.notEmpty"
                  defaultMessage="Trường này không được để trống!"
                />
              ),
            },
          ]}
          name="code"
        />
        <ProFormText
          label={intl.formatMessage({
            id: 'pages.company.table.name',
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
                  id="pages.company.createUpdateForm.maxLength"
                  defaultMessage="Bạn không được nhập quá 50 ký tự!"
                />
              ),
            },
            {
              whitespace: true,
              message: (
                <FormattedMessage
                  id="pages.company.createUpdateForm.notEmpty"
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

export default CreateUpdateCompany;
