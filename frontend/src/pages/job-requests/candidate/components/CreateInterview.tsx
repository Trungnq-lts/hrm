import { Modal, Form } from 'antd';
import { useIntl, FormattedMessage } from 'umi';
import ProForm, {
  ProFormSelect,
  ProFormText,
  ProFormRadio,
  ProFormDateTimePicker,
} from '@ant-design/pro-form';
import React, { useEffect, useState } from 'react';
import { userIdAndName } from '@/services/lotus/user';
import { getCVById } from '@/services/lotus/cv';

export type FormValueTypeInterView = {} & Partial<API.InterviewListItem>;
export type UpdateFormProps = {
  jobName: string | undefined;
  onCancel: () => void;
  modalVisible: boolean;
  props: FormValueTypeInterView | undefined;
  onSubmit: (values: FormValueTypeInterView, cb: () => void) => Promise<void>;
  CvId: string;
  candidate: any;
  onSendMail: (name: string, job: string, date?: string) => void;
};
const CreateInterview: React.FC<UpdateFormProps> = ({
  modalVisible,
  onCancel,
  CvId,
  onSubmit,
  candidate,
  jobName,
  onSendMail,
  props,
}) => {
  const intl = useIntl();
  const [form] = Form.useForm();
  const [hidden, setHiden] = useState<string>('Online');
  const [users, setUsers] = useState<API.UserIdAndName>();
  const [cv, setCV] = useState<API.CvListItem>({} as API.CvListItem);
  const titleText = (
    <FormattedMessage id={'pages.interview.title'} defaultMessage="Cập Nhật lịch phỏng vấn" />
  );
  const ButtonOK = <FormattedMessage id={'pages.candidate.formAdd.BtnAdd'} defaultMessage="Thêm" />;
  useEffect(() => {
    form.resetFields();
    async function fetchUserAPI() {
      const dataUsers = await userIdAndName();
      setUsers(dataUsers);
    }
    getCVById(CvId).then((data) => {
      setCV(data);
    });
    fetchUserAPI();
  }, [CvId]);
  const fetchUser = (username?: string) => {
    const rs: any = [];
    const dataUsers: any = users;
    if (dataUsers && dataUsers.length > 0) {
      for (const name of dataUsers) {
        if (name !== null) {
          rs.push({ label: name?.username || '', value: name?.id || '' });
        }
      }
    }
    return rs;
  };
  return (
    <>
      <Modal
        title={titleText}
        visible={modalVisible}
        width="780px"
        onCancel={() => {
          form.resetFields();
          onCancel();
        }}
        okText={ButtonOK}
        onOk={() => {
          form.submit();
        }}>
        <ProForm
          submitter={false}
          form={form}
          autoFocusFirstInput
          name="customerForm"
          onFinish={async (v: Record<string, any>) => {
            props = v as FormValueTypeInterView;
            onSubmit(props, () => {
              console.log('submit', props);
              console.log(form.getFieldValue);
            });
            onSendMail(
              cv?.name || '...',
              jobName || '...',
              form.getFieldValue('date').format('DD-MM-YYYY HH:MM') || '',
            );
          }}>
          <div className="form" style={{ display: 'flex' }}>
            <div style={{ width: '100%' }}>
              <ProFormText
                width="md"
                label={intl.formatMessage({
                  id: 'pages.interview.applicants',
                  defaultMessage: 'Ứng Viên',
                })}
                required={true}
                placeholder={cv.name}
                disabled
              />
              <ProForm.Item
                label={intl.formatMessage({
                  id: 'pages.interview.table.timeInterview',
                  defaultMessage: 'Thời Gian Phỏng Vấn',
                })}
                required={true}>
                <ProFormDateTimePicker name="date" />
              </ProForm.Item>
              <ProFormRadio.Group
                width="md"
                label={intl.formatMessage({
                  id: 'pages.interview.form',
                  defaultMessage: 'Hình thức phỏng vấn',
                })}
                name="type"
                options={[
                  {
                    label: 'Online',
                    value: 'Online',
                  },
                  {
                    label: 'Offline',
                    value: 'Offline',
                  },
                ]}
                fieldProps={{
                  onChange: (e: any) => setHiden(e?.target?.value),
                }}
                required={true}
              />
            </div>
            <div style={{ width: '100%' }}>
              <ProFormSelect.SearchSelect
                width={'md'}
                mode="multiple"
                name="interviewers"
                label={intl.formatMessage({
                  id: 'pages.interview.interviewer',
                  defaultMessage: 'Người phỏng vấn',
                })}
                debounceTime={500}
                options={fetchUser(users?.username)}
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
                width="md"
                label={intl.formatMessage({
                  id: 'pages.interview.contact',
                  defaultMessage: 'Liên hệ',
                })}
                name=""
                initialValue="0916.382.295 (Mrs Ngoc Anh)"
              />
              <ProFormText
                width="md"
                fieldProps={{}}
                disabled
                placeholder={jobName || ''}
                name="position"
                label={intl.formatMessage({
                  id: 'pages.interview.nominee',
                  defaultMessage: 'Vị trí ứng tuyển',
                })}
              />
            </div>
          </div>
          <div style={{ width: '95%' }}>
            {hidden && hidden === 'Offline' ? (
              <ProFormText
                label={intl.formatMessage({
                  id: 'pages.interview.location',
                  defaultMessage: 'Địa điểm',
                })}
                name="address"
                initialValue={'17th Floor, MHDI Building, 68 Nguyen Co Thach, Hanoi, Hà Nội'}
                disabled
                required={true}
              />
            ) : (
              <ProFormText
                label="Link"
                required={true}
                name="link"
                rules={[
                  {
                    message: (
                      <FormattedMessage
                        id="pages.interview.link"
                        defaultMessage="Bạn cần điền trường này"
                      />
                    ),
                  },
                ]}
              />
            )}
          </div>
        </ProForm>
      </Modal>
    </>
  );
};

export default CreateInterview;
