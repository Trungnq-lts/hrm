import React, { useEffect } from 'react';
import { useIntl, FormattedMessage } from 'umi';
import { ProFormDatePicker, ProFormSelect, ProFormTextArea } from '@ant-design/pro-form';
import { Modal, Form, Row, Col } from 'antd';
import { TimekeepingErrorEmailType } from '@/consts/timekeeping-error';

export type FormValueType = {} & Partial<API.TimekeepingErrorEmail>;

export type SendMailFormProps = {
  onCancel: () => void;
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  modalVisible: boolean;
  values : API.TimekeepingErrorEmail | undefined;
};

const SendMailForm: React.FC<SendMailFormProps> = ({
  modalVisible,
  onSubmit,
  onCancel,
  values,
}) => {
  const intl = useIntl();

  const okText = intl.formatMessage({
    id: 'pages.timekeeping.sendMail.send',
    defaultMessage: 'Gửi',
  })

  const titleText = intl.formatMessage({
    id: 'pages.searchTable.timekeeping.sendEmail',
    defaultMessage: 'Gửi email lỗi vi phạm',
  })

  const [form] = Form.useForm();

  useEffect(() => {
    if (values?.date) {
      form.setFieldsValue(values);
    } else {
      form.resetFields();
    }
  }, [form, values]);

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
        layout="vertical"
        name="noteForm"
        onFinish={(v: Record<string, any>) => {
          onSubmit(v as FormValueType, () => {
            form.resetFields();
          });
        }}
      >
        <Row gutter={{ sm: 40 }}>
          <Col span={12}>
            <ProFormDatePicker
              disabled={false}
              width={'lg'}
              fieldProps={{
                picker:'month',
                format: 'YYYY-MM',
              }}
              name="date"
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
                  ),
                },
              ]}
            />
          </Col>
          <Col span={12}>
            <ProFormSelect.SearchSelect
              mode="single"
              label={intl.formatMessage({
                id: 'pages.searchTable.timekeeping.sendEmail.type',
                defaultMessage: 'Chọn loại email',
              })}
              name="type"
              options={TimekeepingErrorEmailType}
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
          <Col span={24}>
            <ProFormTextArea
              label={intl.formatMessage({
                id: 'pages.searchTable.timekeeping.sendEmail.note',
                defaultMessage: 'Ghi chú',
              })}
              name="note"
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
        </Row>

      </Form>
    </Modal>
  );
};

export default SendMailForm;