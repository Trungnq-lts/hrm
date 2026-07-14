import React, { useEffect, useState } from 'react';
import { useIntl, FormattedMessage } from 'umi';
import { ProFormDateTimePicker } from '@ant-design/pro-form';
import { Modal, Form, Row, Col } from 'antd';
import { getDateCloseTimekeeping } from '@/services/lotus/timekeeping-errors';

export type FormValueType = {} & Partial<API.TimeLimit>;

export type SendMailFormProps = {
  onCancel: () => void;
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  modalVisible: boolean;
};

const SendMailForm: React.FC<SendMailFormProps> = ({
  modalVisible,
  onSubmit,
  onCancel,
}) => {
  const [dateCloseTimekeeping, setDateCloseTimekeeping] = useState<String>();
  const [dateCloseUpdateReasonTimekeeping, setDateCloseUpdateReasonTimekeeping] = useState<String>();
  const intl = useIntl();

  const okText = intl.formatMessage({
    id: 'pages.searchTable.updateForm.submit',
    defaultMessage: 'Gửi',
  })

  const titleText = intl.formatMessage({
    id: 'pages.searchTable.timekeeping.timeLimit',
    defaultMessage: 'Ngày hết hạn giải trình vi phạm giờ làm ',
  })

  const [form] = Form.useForm();

  useEffect(() => {
    async function fetchDateClose() {
      let dateClose = await getDateCloseTimekeeping();
      setDateCloseTimekeeping(dateClose.dateCloseTimekeeping);
      setDateCloseUpdateReasonTimekeeping(dateClose.dateCloseUpdateReasonTimekeeping);
      form.setFieldsValue({...dateClose})
    }
    fetchDateClose();
  }, []);

  return (
    <Modal
      title={titleText}
      visible={modalVisible}
      width="500px"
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
        <Row>
          <div>
            <h4 >
              Chọn ngày giờ chốt công của nhân viên trong tháng 
            </h4>
            <h4>
              Lưu ý: Sau thời gian này mọi tính năng về giải trình chấm công đều bị vô hiệu cho đến khi mở lại 
            </h4>
          </div>
        </Row>
        <Row gutter={{ sm: 20 }}>
          <Col span={24}>
            <ProFormDateTimePicker
              disabled={false}
              initialValue={dateCloseUpdateReasonTimekeeping}
              width={'lg'}
              fieldProps={{
                format:"YYYY-MM-DD HH:mm",
                showMinute:false,
              }}
              name="dateCloseUpdateReasonTimekeeping"
              label={intl.formatMessage({
                id: 'pages.request.createForm.dateCloseUpdateReasonTimekeeping',
                defaultMessage: 'Thời gian chặn giải trình',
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
        </Row>
        <Row gutter={{ sm: 20 }}>
          <Col span={24}>
            <ProFormDateTimePicker
              disabled={false}
              initialValue={dateCloseTimekeeping}
              width={'lg'}
              fieldProps={{
                format:"YYYY-MM-DD HH:mm",
                showMinute:false,
              }}
              name="dateCloseTimekeeping"
              label={intl.formatMessage({
                id: 'pages.request.createForm.dateCloseTimekeeping',
                defaultMessage: 'Thời gian chặn confirm',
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
        </Row>

      </Form>
    </Modal>
  );
};

export default SendMailForm;