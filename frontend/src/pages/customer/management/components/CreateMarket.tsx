import React, { useEffect } from 'react';
import { useIntl, FormattedMessage } from 'umi';
import ProForm, { ProFormText } from '@ant-design/pro-form';
import { Modal, Form } from 'antd';

export type FormValueType = {} & Partial<API.MarketCreateForm>;

export type UpdateFormProps = {
  onCancel: () => void;
  onSubmit: (values: FormValueType) => void;
  modalVisible: boolean;
  values?: Partial<API.MarketCreateForm> | undefined;
}

const CreateMarket: React.FC<UpdateFormProps> = ({
  modalVisible,
  onSubmit,
  onCancel,
  values,
}) => {

  const intl = useIntl();
  const [form] = Form.useForm();


  useEffect(() => {
    if (values) {
      form.setFieldsValue(values);
    } else {
      form.resetFields();
    }
  }, [form, values]);

  const okText = intl.formatMessage({
    id: 'pages.searchTable.updateForm.create',
    defaultMessage: 'Tạo mới',
  });


  const titleText = intl.formatMessage({
    id: 'pages.searchTable.createUpdateForm.newMarket',
    defaultMessage: 'Tạo thị trường',
  });

  return (
    <Modal
      title={titleText}
      visible={modalVisible}
      onCancel={() => {
        form.resetFields();
        onCancel();
      }}
      okText={okText}
      onOk={()=> {
        form.submit()
      }}
    >
      <ProForm
        submitter={false}
        autoFocusFirstInput
        form={form}
        onFinish={async (v: Record<string, any>) => {
          onSubmit(v);
          form.resetFields()
        }}
      >
        <Form.Item >
            <ProFormText
              label={intl.formatMessage({
                id: 'pages.customer.createUpdateForm.nameMarket',
                defaultMessage: 'Tên thị trường',
              })}
              name="name"
              rules={[
                {
                  required: true,
                  message: (
                    <FormattedMessage
                      id="pages.customer.createUpdateForm.requiredName"
                      defaultMessage="Bạn cần điền trường này"
                    />
                  ),
                },
              ]}
            />
            <ProFormText
              fieldProps={{}}
              label={intl.formatMessage({
                id: 'pages.customer.createUpdateForm.codeMarket',
                defaultMessage: 'Mã thị trường',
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
              ]}
              name="code"
            />
        </Form.Item>
      </ProForm>
    </Modal>
  );
};

export default CreateMarket;
