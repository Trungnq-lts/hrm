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
import { convertName } from '@/utils/format';

export type FormValueTypeOffer = {} & Partial<API.OfferListItem>;
export type UpdateFormProps = {
  listData: API.OfferListItem | undefined
  modalVisible: boolean;
  onCancel: () => void;
  values: API.OfferListItem | undefined;
  onSubmit: (values: FormValueTypeOffer, cb: () => void) => Promise<void>;
}
const SendMail: React.FC<UpdateFormProps> = ({
  listData,
  modalVisible,
  onSubmit,
  onCancel,
  values,
}) => {
  const { Paragraph, Text } = Typography;
  const [hiddenModal, setHiddenModal] = useState<boolean>(false)
  const [form] = Form.useForm();
  const [offer, setOffer] = useState<API.OfferListItem>();
  const actionRef = useRef<ActionType>();
  const intl = useIntl();

  const [editPosition, setEditPosition] = useState('Software Engineer')
  const [editEmployer, setEditEmployer] = useState('Sales executive')
  const [editCompany, setEditCompany] = useState('LTS Edu')
  const [editNameLeader, setEditNameLeader] = useState('Ms. Ngo Thi Thanh Binh – Sales Leader')
  const [editSalary, setEditSalary] = useState('100% of the gross salary + commission (if any)')
  const [editSalaryPolicy, setEditSalaryPolicy] = useState('X.000.000 VND Gross + Commission. The salary package is 13 months salary per year')
  const [editIncome, setEditIncome] = useState('6,000,000')
  const [editGrossSalary, setEditGrossSalary] = useState('6,000,000')
  const [editPIT, setEditPIT] = useState('600,000')
  const [editNetSalary, setEditNetSalary] = useState('5,400,000')
  const [editInsuranceLevel, setEditInsuranceLevel] = useState('4,800,000')
  const [editDependentPerson, setEditDependentPerson] = useState('0')
  const [editGrossAllowance, setEditGrossAllowance] = useState('0')
  const [editSocialInsurance, setEditSocialInsurance] = useState('-384,000')
  const [editHealthInsurance, setEditHealthInsurance] = useState('-72,000')
  const [editUnemploymentInsurance, setEditUnemploymentInsurance] = useState('-48,000')
  const [editIncomeBeforeTax, setEditIncomeBeforeTax] = useState('5,496,000')
  const [editDeductionYourself, setEditDeductionYourself] = useState('11,000,000')
  const [editDeductionDependentPerson, setEditDeductionDependentPerson] = useState('0')
  const [editTaxableIncome, setEditTaxableIncome] = useState('0')
  const [editPersonalIncomeTax, setEditPersonalIncomeTax] = useState('0')
  const [editNetIncome, setEditNetIncome] = useState('5,496,000')
  const [editDateExpire, setEditDateExpire] = useState(format(new Date(), 'eeee dd-MM-yyyy'))

  const [HiddenIcon, setHiddenIcon] = useState(true);
  const reportTemplateRef: any = useRef(null);

  useEffect(() => {
    if(values?.id){
      getOfferDetail(values?.id).then(data => {
        setOffer(data);
      })
      setHiddenIcon(true)
    }
  }, [values]);

  const handleGeneratePdf = async () => {
    const doc = new jsPDF();
    doc.html(reportTemplateRef.current, {
      async callback(doc:any) {
        const fileName = `${convertName(offer?.cv?.name?.split(" ").join("_"))}_${format(new Date(), 'dd_MM_yyyy')}.pdf`;
        const stringPdf = doc.output('datauristring');
        const dataPdf = stringPdf?.split('base64,')[1];
        const data = [{
          to: offer?.cv?.email,
          type: EmailTypes.MAIL_OFFER,
          data: {
            fullName:offer?.cv?.name,
            jobInterview:offer?.jobName,
            dateTime:editDateExpire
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
      <div style={{ paddingBottom: '20px', borderBottom: '1px solid #bfbfbf' }}>
        <Button onClick={() => setHiddenModal(true)} style={{ width: "20%", marginRight: "2%" }}>Thank You</Button>
        <Button  style={{ width: "20%" }} onClick={() => setHiddenModal(false)}>Congratulations</Button>
        <Button type="primary" style={{ marginRight: '3%',float:'right' }} onClick={() => { setHiddenIcon(false); handleGeneratePdf() }}>Send Mail</Button>
      </div>
      {hiddenModal ?
        <ProForm
          submitter={false}
          form={form}
          onFinish={async (v: Record<string, any>) => {
            onSubmit(v as FormValueTypeOffer, () => {
              form.resetFields();
            });
          }}
        >
          <ProForm.Item>
            <div className='thanksEmail' style={{ border: "1px solid #d4d4d4", padding: "2%", marginTop: "2%" }}>
              <div className='userName'>
                <i><b>Dear {listData?.cv?.name},</b></i>
              </div>
              <div className='content'>
                <span>LTS Group would like to thank you for attending our interview. </span>
                <p>
                  We greatly appreciate your qualifications and experience for the <b>{listData?.cv?.job}</b> position.
                  However, due to the number of vacancies being limited and there being no suitable projects for your skill at this time,
                  we regret to inform you that we are not able to get you to work at this time.
                </p>
                <p>
                  In any case, we are keeping your profile and your contact in our resources for our future projects and other chances.
                </p>
                <p>We wish you all the best and look forward to cooperating with you in the future. </p>
              </div>
              <div className='footer'>
                <b>Thank you and Best regards!</b>
              </div>
            </div>
          </ProForm.Item>
        </ProForm> :
        <div ref={reportTemplateRef} style={{ width: '1000px', display: 'flex', justifyContent: 'center', paddingRight: '50px' }}>
          <div style={{ width: '820px' }}>
            <div style={{ paddingTop: '10px' }}>
              <Paragraph>
                <div>
                  <table style={{ width: '100%' }}>
                    <tr>
                      <td style={{ height: '100px' }}>
                        <Image src="/images/lts_group2.png" width={300}/>
                      </td>
                      <td>
                        <b>Lotus Technology Service JSC.</b>
                        <p>17th MHDI building, 68 Nguyen Co Thach Street,<br />
                          Nam Tu Liem District, Ha Noi, Vietnam<br />
                          Website: https://ltsgroup.tech/<br />
                          Tel: +8424-6660-7474</p>
                      </td>
                    </tr>
                  </table>
                </div>
              </Paragraph>
              <Paragraph>
                Hanoi,{format(new Date(), 'eeee dd, yyyy')}
              </Paragraph>
              <Paragraph>
                <b>Dear {convertName(values?.cv?.name)}</b>
              </Paragraph>
              <Paragraph>
                Thank you very much for your interest in working with LTS Group.
                We are delighted to offer you the position of {HiddenIcon ? <Text editable={{ onChange: setEditPosition }}>{editPosition}</Text> : editPosition} with commencing start date of {format(new Date(), 'eeee dd')} , {moment().format('YYYY')}.
                We trust that your knowledge, skills & experiences will be among our most valuable assets.
              </Paragraph>
              <Paragraph>
                As a {HiddenIcon ? <Text editable={{ onChange: setEditEmployer }}>{editEmployer}</Text> : editEmployer},
                you will be responsible for performing tasks under projects and the {HiddenIcon ? <Text editable={{ onChange: setEditCompany }}>{editCompany}</Text> : editCompany}  .
                You will work closely and report directly to {HiddenIcon ? <Text editable={{ onChange: setEditNameLeader }}>{editNameLeader}</Text> : editNameLeader}.
              </Paragraph>
              <Paragraph>
                Working time is from 8:30 am to 5:30 pm, Monday to Friday in Vietnam at 17th MHDI building, 68 Nguyen Co Thach Street, Nam Tu Liem District, Ha Noi City.
                Other cases, you will follow the client site or additional branch time.
              </Paragraph>
              <Paragraph>
                LTS offers you the contract below:
              </Paragraph>
              <Paragraph>
                <Text strong>
                  <b>Probationary Contract:</b>
                </Text>
              </Paragraph>
              <Paragraph>
                02 months from the starting date with the monthly salary is {HiddenIcon ? <Text editable={{ onChange: setEditSalary }}>{editSalary}</Text> : editSalary}.
                To get detailed information, please refer to the appendix at the end of this offer letter.
              </Paragraph>
              <Paragraph>
                For termination, the notice must be handled 02 weeks in advance with the manager’s approval.
                During the training period, you will be trained professional skills and knowledge related to the job.
                You are also highly recommended to perform your assignments and improve skills.
              </Paragraph>
              <Paragraph>
                <Text strong>
                  <b>Next contract:</b>
                </Text>
              </Paragraph>
              <Paragraph>
                Long term contract will be signed after the probationary period and be renewed automatically annually.
                The monthly salary will be {HiddenIcon ? <Text editable={{ onChange: setEditSalaryPolicy }}>{editSalaryPolicy}</Text> : editSalaryPolicy}. Monthly salary will pay on the 3rd day of the next month.
              </Paragraph>
              <Paragraph>
                Every year, the performance will be reviewed twice per year in Jan and July for the promotion and year-end bonus following the company policy and the business.
                Other competencies will follow the government labor regulation such as public holidays, insurances...
              </Paragraph>
              <Paragraph>
                <Text strong>
                  <b>Please confirm your acceptance of this offer by signing and returning this letter by 8:00 PM, {HiddenIcon ? <Text editable={{ onChange: setEditDateExpire }}>{editDateExpire}</Text> : editDateExpire}.</b>
                </Text>
              </Paragraph>
              <Paragraph>
                <Text strong>
                  <b>
                    Sincerely,<br />
                    LTS HR TEAM
                  </b>
                </Text>
              </Paragraph>
              <Paragraph>
                <Text strong>
                  <b>
                    <Text underline>Notes:</Text>
                    {" "}Documents to be prepared for your working at LTS:
                  </b>
                </Text>
              </Paragraph>
              <Paragraph style={{ fontSize: '13px' }}>
                <Text italic>
                  Resume, Medical Report issued by hospitals, 2 Notarized copy of ID Card, 1 Notarized copy of Birth certificate,
                  1 Copy of University/College Diploma, Certificate of Temporary graduation, Other certificates, diplomas (if any),
                  Social Insurance book of your ex-company (if any), Notarized copy of “So ho khau”.
                </Text>
              </Paragraph>
              <Paragraph>
                Please bring all the documents together to the company in your first working date.
              </Paragraph>
              <Paragraph>
                We look forward to welcoming you to LTS!
              </Paragraph>
              <div>
                <table style={{ width: '100%' }}>
                  <tr>
                    <th style={{ width: '50%' }}>
                      On behalf of LTS Group
                    </th>
                    <th style={{ width: '50%' }}>
                      Applicant’s Signature
                      <p style={{ fontWeight: 'normal' }}>
                        I hereby certify that I have read, understand and accept the offer's content.
                        I confirm that I will be able to start working at LTS.
                      </p>
                    </th>
                  </tr>
                  <tr>
                    <td style={{ height: '100px' }}></td>
                    <td></td>
                  </tr>
                </table>
              </div>
              <Paragraph style={{ textAlign: 'center' }}>
                ---------------------------------------------------------------------------------------------------------------------------------
              </Paragraph>
              <Paragraph>
                <Text italic>
                  <b>
                    <Text strong>Note: </Text>
                    Please keep all information of this offer letter as confidential.
                  </b>
                </Text>
              </Paragraph>
              <Paragraph strong style={{ paddingTop: '50px', fontFamily: 'initial', fontSize: '20px', textAlign: 'center' }}>
                <b>APPENDIX FOLLOWING WITH OFFER LETTER</b>
              </Paragraph>
              <Text strong>
                <b>Probationary contract:</b>
              </Text>
              <Paragraph>
                Your income will be deducted 10% following personal income tax (PIT) law.
                <table style={{ width: '100%', border: '1px solid #b7b2b2', textAlign: 'center' }}>
                  <tr style={{ height: '70px' }}>
                    <th style={{ border: '1px solid #b7b2b2' }}>
                      Gross income
                    </th>
                    <th style={{ border: '1px solid #b7b2b2' }}>
                      PIT
                    </th>
                    <th style={{ border: '1px solid #b7b2b2' }}>
                      Net salary
                    </th>
                  </tr>
                  <tr style={{ height: '70px' }}>
                    <td style={{ border: '1px solid #b7b2b2', width: '33%' }}>{HiddenIcon ? <Text editable={{ onChange: setEditIncome }}>{editIncome}</Text> : editIncome}</td>
                    <td style={{ border: '1px solid #b7b2b2', width: '33%' }}>{HiddenIcon ? <Text editable={{ onChange: setEditPIT }} >{editPIT}</Text> : editPIT}</td>
                    <td style={{ border: '1px solid #b7b2b2', width: '33%' }}>{HiddenIcon ? <Text editable={{ onChange: setEditNetSalary }} >{editNetSalary}</Text> : editNetSalary}</td>
                  </tr>
                </table>
              </Paragraph>
              <Paragraph>
                <Text strong>
                  <b>Next contract:</b>
                </Text>
                <div>
                  <table style={{ width: '100%', border: '1px solid #b7b2b2', textAlign: 'center' }}>
                    <tr style={{ height: '70px' }}>
                      <th style={{ border: '1px solid #b7b2b2', width: '33%' }}>
                        Gross income
                      </th>
                      <th style={{ border: '1px solid #b7b2b2', width: '33%' }}>
                        Insurance Level
                      </th>
                      <th style={{ border: '1px solid #b7b2b2', width: '33%' }}>
                        Number of dependent person
                      </th>
                    </tr>
                    <tr style={{ height: '70px' }}>
                      <td style={{ border: '1px solid #b7b2b2' }}><Text>{editIncome}</Text></td>
                      <td style={{ border: '1px solid #b7b2b2' }}>{HiddenIcon ? <Text editable={{ onChange: setEditInsuranceLevel }} >{editInsuranceLevel}</Text> : editInsuranceLevel}</td>
                      <td style={{ border: '1px solid #b7b2b2' }}>{HiddenIcon ? <Text editable={{ onChange: setEditDependentPerson }} >{editDependentPerson}</Text> : editDependentPerson}</td>
                    </tr>
                  </table>
                </div>
              </Paragraph>
              <Paragraph>
                <Text>
                  Your monthly income is listed as below:
                </Text>
                <table style={{ width: '100%', border: '1px solid #b7b2b2', textAlign: 'center' }}>
                  <tr style={{ height: '30px' }}>
                    <td style={{ border: '1px solid #b7b2b2' }}>1</td>
                    <td style={{ border: '1px solid #b7b2b2', fontWeight: 'bolder' }}>Gross salary</td>
                    <td style={{ border: '1px solid #b7b2b2', width: '20%' }}>{HiddenIcon ? <Text editable={{ onChange: setEditGrossSalary }}>{editGrossSalary}</Text> : editGrossSalary}</td>
                  </tr>
                  <tr style={{ height: '30px' }}>
                    <td style={{ border: '1px solid #b7b2b2' }}>2</td>
                    <td style={{ border: '1px solid #b7b2b2', fontWeight: 'bolder' }}>Gross Allowance (if have)</td>
                    <td style={{ border: '1px solid #b7b2b2' }}>{HiddenIcon ? <Text editable={{ onChange: setEditGrossAllowance }} >{editGrossAllowance}</Text> : editGrossAllowance}</td>
                  </tr>
                  <tr style={{ height: '30px' }}>
                    <td style={{ border: '1px solid #b7b2b2' }}>3</td>
                    <td style={{ border: '1px solid #b7b2b2', fontWeight: 'bolder' }}>Gross income</td>
                    <td style={{ border: '1px solid #b7b2b2' }}><Text>{editIncome}</Text></td>
                  </tr>
                  <tr style={{ height: '30px' }}>
                    <td style={{ border: '1px solid #b7b2b2' }}>4</td>
                    <td style={{ border: '1px solid #b7b2b2', fontWeight: 'bolder' }}>Social Insurance (8%)</td>
                    <td style={{ border: '1px solid #b7b2b2' }}>{HiddenIcon ? <Text editable={{ onChange: setEditSocialInsurance }} >{editSocialInsurance}</Text> : editSocialInsurance}</td>
                  </tr>
                  <tr style={{ height: '30px' }}>
                    <td style={{ border: '1px solid #b7b2b2' }}>5</td>
                    <td style={{ border: '1px solid #b7b2b2', fontWeight: 'bolder' }}>Health Insurance (1.5%)</td>
                    <td style={{ border: '1px solid #b7b2b2' }}>{HiddenIcon ? <Text editable={{ onChange: setEditHealthInsurance }} >{editHealthInsurance}</Text> : editHealthInsurance}</td>
                  </tr>
                  <tr style={{ height: '30px' }}>
                    <td style={{ border: '1px solid #b7b2b2' }}>6</td>
                    <td style={{ border: '1px solid #b7b2b2', fontWeight: 'bolder' }}>Unemployment Insurance (1%)</td>
                    <td style={{ border: '1px solid #b7b2b2' }}>{HiddenIcon ? <Text editable={{ onChange: setEditUnemploymentInsurance }} >{editUnemploymentInsurance}</Text> : editUnemploymentInsurance}</td>
                  </tr>
                  <tr style={{ height: '30px' }}>
                    <td style={{ border: '1px solid #b7b2b2' }}>7</td>
                    <td style={{ border: '1px solid #b7b2b2', fontWeight: 'bolder' }}>Income before tax</td>
                    <td style={{ border: '1px solid #b7b2b2' }}>{HiddenIcon ? <Text editable={{ onChange: setEditIncomeBeforeTax }} >{editIncomeBeforeTax}</Text> : editIncomeBeforeTax}</td>
                  </tr>
                  <tr style={{ height: '30px' }}>
                    <td style={{ border: '1px solid #b7b2b2' }}>8</td>
                    <td style={{ border: '1px solid #b7b2b2', fontWeight: 'bolder' }}>Deduction for yourself</td>
                    <td style={{ border: '1px solid #b7b2b2' }}>{HiddenIcon ? <Text editable={{ onChange: setEditDeductionYourself }} >{editDeductionYourself}</Text> : editDeductionYourself}</td>
                  </tr>
                  <tr style={{ height: '30px' }}>
                    <td style={{ border: '1px solid #b7b2b2' }}>9</td>
                    <td style={{ border: '1px solid #b7b2b2', fontWeight: 'bolder' }}>Deduction for dependent person</td>
                    <td style={{ border: '1px solid #b7b2b2' }}>{HiddenIcon ? <Text editable={{ onChange: setEditDeductionDependentPerson }} >{editDeductionDependentPerson}</Text> : editDeductionDependentPerson}</td>
                  </tr>
                  <tr style={{ height: '30px' }}>
                    <td style={{ border: '1px solid #b7b2b2' }}>10</td>
                    <td style={{ border: '1px solid #b7b2b2', fontWeight: 'bolder' }}>Taxable income</td>
                    <td style={{ border: '1px solid #b7b2b2' }}>{HiddenIcon ? <Text editable={{ onChange: setEditTaxableIncome }} >{editTaxableIncome}</Text> : editTaxableIncome}</td>
                  </tr>
                  <tr style={{ height: '30px' }}>
                    <td style={{ border: '1px solid #b7b2b2' }}>11</td>
                    <td style={{ border: '1px solid #b7b2b2', fontWeight: 'bolder' }}>Personal income tax</td>
                    <td style={{ border: '1px solid #b7b2b2' }}>{HiddenIcon ? <Text editable={{ onChange: setEditPersonalIncomeTax }} >{editPersonalIncomeTax}</Text> : editPersonalIncomeTax}</td>
                  </tr>
                  <tr style={{ height: '30px' }}>
                    <td style={{ border: '1px solid #b7b2b2' }}>12</td>
                    <td style={{ border: '1px solid #b7b2b2', fontWeight: 'bolder' }}>Net income</td>
                    <td style={{ border: '1px solid #b7b2b2' }}>{HiddenIcon ? <Text editable={{ onChange: setEditNetIncome }} >{editNetIncome}</Text> : editNetIncome}</td>
                  </tr>
                </table>
                Monthly salary will be paid on the 3rd day (+/-5 days depending on actual situation) of the next month.
              </Paragraph>
            </div>
          </div>
        </div>
      }
    </Modal>
  );
}
export default SendMail;