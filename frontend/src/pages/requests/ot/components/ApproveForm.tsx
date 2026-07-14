import React from 'react';
import { useIntl, FormattedMessage } from 'umi';
import { ProFormTextArea, ProFormText } from '@ant-design/pro-form';
import { Modal, Form } from 'antd';
import { MultipleRequest, requestStatus } from '@/consts/request';

export type FormValueType = {} & Partial<API.RequestListItem>;

export type ApproveFormProps = {
  typeApprove: String;
  onCancel: () => void;
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  modalVisible: boolean;
  values?: Partial<API.RequestListItem> | undefined;
};

const mes = [
  {
    type:requestStatus.APPROVED,
    okText:{id: 'pages.searchTable.leaveForm.approve',defaultMessage: 'Chấp nhận'},
    titleText:{id: 'pages.searchTable.leaveForm.approveRequest',defaultMessage: 'Bạn có muốn chấp nhận yêu cầu không ?'}
  },
  {
    type:requestStatus.REJECTED,
    okText:{id: 'pages.searchTable.leaveForm.reject',defaultMessage: 'Từ chối'},
    titleText:{id: 'pages.searchTable.leaveForm.rejectRequest',defaultMessage: 'Bạn có muốn từ chối yêu cầu không ?'}
  },
  {
    type:requestStatus.REVIEWED,
    okText:{id: 'pages.searchTable.leaveForm.review',defaultMessage: 'Review'},
    titleText:{id: 'pages.searchTable.leaveForm.reviewRequest',defaultMessage: 'Bạn có muốn review không ?'}
  },
  {
    type:MultipleRequest,
    okText:{id: 'pages.searchTable.leaveForm.approve',defaultMessage: 'Chấp nhận'},
    titleText:{id: 'pages.searchTable.leaveForm.approveRequest',defaultMessage: 'Bạn có muốn chấp nhận yêu cầu không ?'}
  },
  {
    type:requestStatus.REJECTED,
    okText:{id: 'pages.searchTable.leaveForm.reject',defaultMessage: 'Từ chối'},
    titleText:{id: 'pages.searchTable.leaveForm.rejectRequest',defaultMessage: 'Bạn có muốn từ chối yêu cầu không ?'}
  },{
    type:requestStatus.REQUEST_OT,
    okText:{id: 'pages.searchTable.leaveForm.offerWorkingDay',defaultMessage: 'Từ chối'},
    titleText:{id: 'pages.searchTable.leaveForm.offerWorkingDayRequest',defaultMessage: 'Cập nhật số công của thành viên?'}
  }
]

const ApproveForm: React.FC<ApproveFormProps> = ({
  typeApprove,
  modalVisible,
  onSubmit,
  onCancel,
  values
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
        {typeApprove === requestStatus.REJECTED && (
          <ProFormTextArea
            label={'Comment'}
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
            name="note"
          />
        )}

        {
          typeApprove === requestStatus.REQUEST_OT && (

            <>
            <ProFormText label={intl.formatMessage({
              id:'pages.searchTable.updateForm.request.workDaysLabel',
              defaultMessage:'Số công',
            })}
            name='days'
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
            ]}/>
            <ProFormTextArea
            label={intl.formatMessage({
              id:'pages.searchTable.leaveForm.reason',
              defaultMessage:'Lý do'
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
            name="noteEditDay"
          />
            </>
          )
        }
      </Form>
    </Modal>
  );
};

export default ApproveForm;
