import { Modal, Form } from 'antd';
import { useIntl, FormattedMessage } from 'umi';
import ProForm, { ProFormSelect, ProFormText, ProFormRadio } from '@ant-design/pro-form';
import React, { useState, useEffect } from 'react';
import { listJobTable } from '@/services/lotus/interviews';
import { listCVs } from '@/services/lotus/cv';
import { ProFormDateTimePicker } from '@ant-design/pro-components';
import { userIdAndName } from '@/services/lotus/cv';
export type FormValueType = {} & Partial<API.InterviewListItem>;
export type UpdateFormProps = {
  onCancel: () => void;
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  modalVisible: boolean;
  values?: Partial<API.InterviewListItem> | undefined;
  onSendMail: (name:string,job:string,date?:string)=>void;
  props: FormValueType|undefined;
}
const CreateAddNewInterviews: React.FC<UpdateFormProps> = ({
  modalVisible,
  onSubmit,
  onCancel,
  values,
  onSendMail,
  props
}) => {
  const intl = useIntl();
  const [form] = Form.useForm();
  const [listJobs, setListJobs] = useState([]);
  const [listData, setListData] = useState([]);
  const [changeType, setChangeType] = useState('');
  const [placeholder, setPlaceholder] = useState('');
  const [hiddenLink, setHiddenLink] = useState(false);
  const [users, setUsers] = useState<API.UserIdAndName>();
  const [cvs, setCvs] = useState<API.CvList>();
  const [username, setUserName] = useState<string>('');
  const [jobsetinterview, setJobInterView] = useState<string>('');
  const contactText = '0916.382.295 (Mrs Ngoc Anh)'
  const changeValue = (e: any) => {
    const changeValue = e;
    setChangeType(changeValue)
  }
  const UpdateText = values?.id
    ? {
      id: 'Cập Nhật'
    }
    : {
      id: 'pages.candidate.formAdd.BtnAdd'
    }
  const fetchCvs = () => {
    const rs: any = [];
    const dataCvs: any = cvs?.data;
    if (dataCvs && dataCvs?.length > 0) {
      for (const cv of dataCvs) {
        if (cv !== null) rs.push({ label: cv?.name || '', value: cv?.id || '', email: cv?.email });
      }
    }
    return rs;
  };
  const titleText = values?.id
    ? intl.formatMessage({
      id: 'pages.interview.title',
    })
    : intl.formatMessage({
      id: 'pages.interview.title',
    });
  useEffect(() => {
    if (changeType === "Offline") {
      setPlaceholder('17th Floor, MHDI Building, 68 Nguyen Co Thach, Hanoi, Hà Nội')
      setHiddenLink(false)
    } else if (changeType === "Online") {
      setHiddenLink(true)
      setPlaceholder('')
    }
  }, [changeType])
  useEffect(() => {
    Promise.resolve(listJobTable()).then((data: any) => {
      setListJobs(data?.map((d: any) => {
        return { label: d?.code || '', value: d?.id || '' }
      }));
    })
  }, []);

  useEffect(() => {
    async function fetchUsersAPI() {
      const dataUsers = await userIdAndName();
      const dataCvs = await listCVs();
      setCvs(dataCvs);
      setUsers(dataUsers)
    }
    fetchUsersAPI();
  }, [])

  const fetchUsers = () => {
    const rs: any = [];
    const dataUsers: any = users;
    if (dataUsers && dataUsers.length > 0) {
      for (const name of dataUsers) {
        if (name !== null) {
          rs.push({ label: name?.username || '', value: name?.id || '', email: name?.email });
        }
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
        onCancel();
      }}
      okText={intl.formatMessage(UpdateText)}
      onOk={() => {
        form.submit();
      }}
    >
      <ProForm
        name="customerForm"
        submitter={false}
        autoFocusFirstInput
        form={form}
        onFinish={async (v: Record<string, any>) => {
          props = (v as FormValueType)
            onSubmit(props,()=>{
            });
          onSendMail(username ||"...",jobsetinterview||"...",form.getFieldValue('date').format("DD-MM-YYYY HH:MM")||"");

        }}
      >
        <div className='form' style={{ display: "flex", }}>
          <div className='formLeft' style={{ width: "100%" }}>
            <ProFormSelect
              width='md'
              mode='single'
              label={intl.formatMessage({ id: 'pages.interview.applicants' })}
              name="cvId"
              rules={[{ required: true }]}
              options={fetchCvs()}
              fieldProps={{
                onChange: (e:any,option:any)=>{
                  setUserName(option.label);    
              }}}
            />
            <ProFormDateTimePicker
              width='md'
              label={intl.formatMessage({ id: 'pages.interview.table.timeInterview' })}
              name="date"
            />
            <ProFormRadio.Group
              width='md'
              label={intl.formatMessage({ id: 'pages.interview.form' })}
              name='type'
              options={["Online", "Offline"]}
              fieldProps={{
                onChange: (e) => {
                  changeValue(e.target.value)
                }
              }}
            />
          </div>
          <div className='formRight' style={{ width: "100%" }}>
            <ProFormSelect.SearchSelect
              width={'md'}
              mode='multiple'
              name="interviewers"
              label={intl.formatMessage({ id: 'pages.interview.table.joinerInterview' })}
              options={fetchUsers()}
              rules={[
                {
                  required: true,
                  message: (
                    <FormattedMessage
                      id="pages.interview.interviewer"
                      defaultMessage="Bạn cần chọn trường này"
                    />
                  ),
                },
              ]}
            />
            <ProFormText
              width='md'
              label={intl.formatMessage({ id: 'pages.interview.contact' })}
              name='contact'
              initialValue={contactText}
            />
            <ProFormSelect
              width='md'
              name="jobRequest"
              label={intl.formatMessage({
                id: 'pages.cv.createForm.nominee',
                defaultMessage: 'Vị trí ứng tuyển'
              })}
              options={listJobs}
              rules={[
                {
                  required: true,
                  message: (
                    <FormattedMessage
                      id="pages.cv.createForm.nominee"
                      defaultMessage="Bạn cần điền trường này"
                    />
                  )
                }
              ]}
              fieldProps={{
                onChange: (e:any,option:any)=>{
                  setJobInterView(option.label)
              }}}
            />
          </div>
        </div>
        <div className='formBottom' style={{ width: "94%" }}>
          <ProFormText
            label={intl.formatMessage({
              id: "pages.interview.location",
              defaultMessage: 'Địa điểm'
            })}
            name="address"
            rules={[{
              message: (
                <FormattedMessage
                  id="pages.interview.location"
                  defaultMessage="Bạn cần điền trường này"
                />
              )
            }]}
            initialValue="17th Floor, MHDI Building, 68 Nguyen Co Thach, Hanoi, Hà Nội"
            wrapperCol={{ span: 24 }}
            fieldProps={{
              value: placeholder
            }}
            disabled
          />
          {hiddenLink &&
            <ProFormText
              label={intl.formatMessage({
                id: "pages.interview.link",
                defaultMessage: 'Link'
              })}
              name="link"
              rules={[{
                required: true,
                message: (
                  <FormattedMessage
                    id="pages.interview.link"
                    defaultMessage="Bạn cần điền trường này"
                  />
                )
              }]}
              wrapperCol={{ span: 24 }}
            />
          }
        </div>
      </ProForm>
    </Modal>
  )
}
export default CreateAddNewInterviews;