import React from 'react';
import { useIntl, FormattedMessage } from 'umi';
import { ProFormTextArea } from '@ant-design/pro-form';
import { Modal, Form } from 'antd';

export type FormValueType = {link:string};

export type SendMailFormProps = {
  onCancel: () => void;
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  modalVisible: boolean;
  values?: Partial<API.RequestListItem> | undefined;
};

const SendMailForm: React.FC<SendMailFormProps> = ({
  modalVisible,
  onSubmit,
  onCancel,
  values
}) => {
  const intl = useIntl();
  
  const okText = intl.formatMessage({
    id: 'pages.timekeeping.sendMail.send',
    defaultMessage:'Gửi',
  })

  const titleText = intl.formatMessage({
    id:  'pages.timekeeping.sendMail.title',
    defaultMessage:'Link tổng hợp',
  })

  const [form] = Form.useForm();

  return (
    <Modal
      title={titleText}
      visible={modalVisible}
      width="800px"
      onCancel={() => {
        form.resetFields();
        onCancel();
      }}
      okText={okText}
      onOk={() => {
        form.submit();
      }}
      forceRender={true}
    >
      <Form
        form={form}
        labelCol={{ span: 4 }}
        wrapperCol={{ span: 20 }}
        layout="horizontal"
        name="noteForm"
        onFinish={(v: Record<string, any>) => {
          onSubmit(v as FormValueType, () => {
            form.resetFields();
          });
        }}
      >
          <ProFormTextArea
            label={'Link'}
            rules={[
              {
                required: true,
                message: (
                  <FormattedMessage
                    id="pages.searchTable.leaveForm.requiredComment"
                    defaultMessage="Bạn cần nhập vào nhận xét!"
                  />
                ),
              },
            ]}
            name="link"
          />
      </Form>
    </Modal>
  );
};

export default SendMailForm;