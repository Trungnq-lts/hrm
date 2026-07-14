import React, { useEffect, useRef, useState } from 'react';
import { Button, Modal, Form, Image, Typography, message } from 'antd';
import ProForm from '@ant-design/pro-form';
import moment from 'moment';
import { format } from 'date-fns';
import jsPDF from 'jspdf';
import { FormattedMessage, useIntl } from 'umi';
import { sendMail } from '@/services/lotus/email';
import { EmailTypes } from '@/consts/email';
import { getOfferDetail } from '@/services/lotus/offer';
import { ActionType } from '@ant-design/pro-table';
import type { ResponseError } from 'umi-request';
import { values } from 'lodash';
import { convertName } from '@/utils/format';
export interface TypeMail{
  name:string,job:string,date?:string
}

export type FormValueTypeInterview = {} & Partial<API.InterviewListItem>;
export type UpdateFormProps = {
  listData: TypeMail;
  modalVisible: boolean;
  onCancel: () => void;
  props: FormValueTypeInterview;
  onSubmit: (values: FormValueTypeInterview, cb: () => void) => Promise<void>;
}
const SendMail: React.FC<UpdateFormProps> = ({
  modalVisible,
  listData,
  onCancel,
  onSubmit,
  props
}) => {
  const [form] = Form.useForm();
  const [offer, setOffer] = useState<API.InterviewListItem>();
  const intl = useIntl();
  const [HiddenIcon, setHiddenIcon] = useState(true);
  const reportTemplateRef: any = useRef(null);


  const handleGeneratePdf = async () => {
    const doc = new jsPDF();
    doc.html(reportTemplateRef.current, {
      async callback(doc:any) {
        const fileName = `${convertName(offer?.cv?.name?.split(" ").join("_"))}_${format(new Date(), 'dd_MM_yyyy')}.pdf`;
        const stringPdf = doc.output('datauristring');
        const dataPdf = stringPdf?.split('base64,')[1];
        const data = [{
          to: offer?.cv?.email,
          type: EmailTypes.MAIL_INTERVIEW,
          data: {
            fullName:offer?.interviewers,
            jobInterview:offer?.cv,
          },
          attachments:[{
              filename:fileName,
              content: dataPdf,
              contentType: 'application/pdf',
              encoding: 'base64'
          }],
        }]
        doc.save(`${convertName(offer?.cv?.name?.split(" ").join("_"))}_${format(new Date(), 'dd_MM_yyyy')}.pdf`)
        const hide = message.loading(intl.formatMessage({ id: 'component.message.approveRejectHandling', defaultMessage: 'Đang xử lý ...' }));
        try{
          await sendMail(data);
          hide();
          message.success(intl.formatMessage({ id: 'component.message.sendEmailSuccess', defaultMessage: 'Đã gửi!' }));
          return true;
        }catch (error) {
          hide();
          const e = error as ResponseError<API.ResError>;
          const { data } = e;
          message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg }));
          return false;
        }
      },
      html2canvas: {
        scale: 0.22,
      },
    });
  }

  const ButtonOK = (
    <FormattedMessage
      id={'pages.candidate.formAdd.sendMail'}
      defaultMessage='Send Mail'
    />
  )
  return (
    <Modal
      visible={modalVisible}
      width="1000px"
      onCancel={() => {
        form.resetFields();
        onCancel();
      }}
      okText={ButtonOK}
      onOk={() => {
        handleGeneratePdf()
        form.submit();
      }}
    >
     
      {
        <ProForm
          submitter={false}
          form={form}
          
          onFinish={
          async()=>{ 
          onSubmit( props, () => {
          console.log("submit");
          form.resetFields();
          })}}
        >
          <ProForm.Item>
            <div className='thanksEmail' style={{ border: "1px solid #d4d4d4", padding: "2%", marginTop: "2%" }}>
              <div className='userName'>
                <i><b>Dear {listData?.name},</b></i>
              </div>
              <div className='content'>
                <span>Thank you for your application and for spending time interviewing with us.</span>
                <p>On behalf of LTS, I am very glad to welcome you to the <b>{listData?.job}</b> position. Kindly find attached herewith the Offer Letter from our company.</p>
                <p>If this offer of employment is acceptable to you, please reply to this email to confirm as soon as possible.</p>
                <p><b>(This offer expires on {listData?.date})</b>. Should you have any further inquiries, please feel free to call me at <b>037.586.5954</b> for support. </p>
                <p>I am looking forward to hearing from you soon & welcoming you to the LTS family.</p>
              </div>
              <div className='footer'>
                <b>Thank you and Best regards!</b>
              </div>
            </div>
          </ProForm.Item>
        </ProForm> 

      }
    </Modal>
  );
}
export default SendMail;