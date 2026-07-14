import React from 'react';
import { useIntl, FormattedMessage } from 'umi';
import { ProFormTextArea } from '@ant-design/pro-form';
import { Modal, Form } from 'antd';
import { MultipleTimeKeeping, TimekeepingErrorStatus } from '@/consts/timekeeping-error';

export type FormValueType = {} & Partial<API.TimeKeepingErrorListItem>;

export type ConfirmFormProps = {
  typeApprove: String;
  onCancel: () => void;
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  modalVisible: boolean;
  values?: Partial<API.RequestListItem> | undefined;
  checkAccess: ACCESS.Check;
};

const mes = [
  {
    type:TimekeepingErrorStatus.CONFIRM,
    okText:{id: 'pages.searchTable.leaveForm.approve',defaultMessage: 'Chấp nhận'},
    titleText:{id: 'pages.searchTable.leaveForm.approveRequest',defaultMessage: 'Bạn có muốn chấp nhận yêu cầu không ?'}
  },
  {
    type:TimekeepingErrorStatus.REJECTED,
    okText:{id: 'pages.searchTable.leaveForm.reject',defaultMessage: 'Từ chối'},
    titleText:{id: 'pages.searchTable.leaveForm.rejectRequest',defaultMessage: 'Bạn có muốn từ chối yêu cầu không ?'}
  },
  {
    type:MultipleTimeKeeping,
    okText:{id: 'pages.searchTable.leaveForm.approve',defaultMessage: 'Chấp nhận'},
    titleText:{id: 'pages.searchTable.leaveForm.approveRequest',defaultMessage: 'Bạn có muốn chấp nhận yêu cầu không ?'}
  },
]

const ConfirmForm: React.FC<ConfirmFormProps> = ({
  typeApprove,
  modalVisible,
  onSubmit,
  onCancel,
  values,
  checkAccess,
}) => {
  const intl = useIntl();
  const okText = intl.formatMessage({
    id: (typeApprove) ? mes.find((o) => o?.type === typeApprove)?.okText?.id : 'pages.searchTable.leaveForm.approve',
    defaultMessage:(typeApprove) ? mes.find((o) => o?.type === typeApprove)?.okText?.defaultMessage : 'Chấp nhận',
  })

  const titleText = intl.formatMessage({
    id: (typeApprove) ? mes.find((o) => o?.type === typeApprove)?.titleText?.id : 'pages.searchTable.leaveForm.approveRequest',
    defaultMessage:(typeApprove) ? mes.find((o) => o?.type === typeApprove)?.titleText?.defaultMessage : 'Chấp nhận',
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
        {typeApprove === TimekeepingErrorStatus.REJECTED && (
          <ProFormTextArea
            label={intl.formatMessage({
              id: "pages.searchTable.timekeeping.comment",
              defaultMessage: "Lý do reject"
            })}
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
            name="adminNote"
          />
        )}
      </Form>
    </Modal>
  );
};

export default ConfirmForm;
