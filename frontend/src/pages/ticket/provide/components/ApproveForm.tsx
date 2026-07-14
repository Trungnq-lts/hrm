import React, { useEffect, useState } from 'react';
import { useIntl, FormattedMessage } from 'umi';
import { ProFormSelect, ProFormTextArea } from '@ant-design/pro-form';
import { Modal, Form } from 'antd';
import { requestTicketStatus } from '@/consts/ticket-request';
import { listTicketAvaiable } from '@/services/lotus/ticket';

export type FormValueType = {} & Partial<API.RequestTicketListItem>;

export type ApproveFormProps = {
  typeApprove: String;
  onCancel: () => void;
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  modalVisible: boolean;
};

const ApproveForm: React.FC<ApproveFormProps> = ({
  typeApprove,
  modalVisible,
  onSubmit,
  onCancel,
}) => {
  const intl = useIntl();
  const [listEmptyTicket, setListEmptyTicket] = useState<API.TicketListItem[]>([]);

  const mes = [
    {
      type: requestTicketStatus.APPROVED,
      okText: { id: 'pages.searchTable.leaveForm.approve', defaultMessage: 'Chấp nhận' },
      titleText: { id: 'pages.searchTable.leaveForm.approveRequest', defaultMessage: 'Bạn có muốn chấp nhận yêu cầu không ?' }
    },
    {
      type: requestTicketStatus.REJECTED,
      okText: { id: 'pages.searchTable.leaveForm.reject', defaultMessage: 'Từ chối' },
      titleText: { id: 'pages.searchTable.leaveForm.rejectRequest', defaultMessage: 'Bạn có muốn từ chối yêu cầu không ?' }
    },
  ]


  const okText = intl.formatMessage({
    id: (typeApprove) ? mes.find((o) => o?.type === typeApprove)?.okText?.id : 'pages.searchTable.leaveForm.approve',
    defaultMessage: (typeApprove) ? mes.find((o) => o?.type === typeApprove)?.okText?.defaultMessage : 'Chấp nhận',
  })

  const titleText = intl.formatMessage({
    id: (typeApprove) ? mes.find((o) => o?.type === typeApprove)?.titleText?.id : 'pages.searchTable.leaveForm.approveRequest',
    defaultMessage: (typeApprove) ? mes.find((o) => o?.type === typeApprove)?.titleText?.defaultMessage : 'Chấp nhận',
  })
  const [form] = Form.useForm();

  useEffect(() => {
    Promise.all([listTicketAvaiable()])
      .then(data => {
        const [dataEmptyTicket] = data;
        setListEmptyTicket(dataEmptyTicket?.data || [])
      })
      .catch(err => console.log(err))
  }, [])

  const fetchEmptyTicket = (keywords: string) => {
    let rs: any = [];
    const res: any = listEmptyTicket;
    if (res && res.length > 0) {
      for (const r of res) {
        rs.push({ label: r?.code || '', value: r?.code || 0 });
      }
      if (keywords) {
        rs = rs.filter((rs: { label: string }) => rs.label.toLocaleLowerCase().indexOf(keywords.toLocaleLowerCase()) !== -1);
      }
    }
    return rs;
  };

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
        {typeApprove === requestTicketStatus.APPROVED && (
          <ProFormSelect
            width={400}
            mode="single"
            name="code"
            debounceTime={500}
            options={fetchEmptyTicket('')}
            showSearch
            label={intl.formatMessage({ id: 'pages.ticket.management.table.code', defaultMessage: 'Số vé xe' })}
            rules={[
              {
                required: true,
                message: (
                  <FormattedMessage
                    id="pages.ticket.management.form.rule"
                    defaultMessage="Bạn cần chọn trường này"
                  />
                ),
              },
            ]}
          />
        )}
        {typeApprove === requestTicketStatus.REJECTED && (
          <ProFormTextArea
            label={<FormattedMessage
              id="pages.searchTable.leaveForm.reason"
              defaultMessage="Lý do"
            />}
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
      </Form>
    </Modal>
  );
};

export default ApproveForm;
