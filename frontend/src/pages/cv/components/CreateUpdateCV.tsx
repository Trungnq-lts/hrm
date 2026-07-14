import React, { useEffect, useState } from 'react';
import { useIntl, FormattedMessage, useModel } from 'umi';
import ProForm, {
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
  ProFormUploadButton,
  ProFormDatePicker,
  ProFormList,
} from '@ant-design/pro-form';
import { Modal, Form, Select, Card, DatePicker, Row, Col } from 'antd';
import styles from '../index.styles.less';
import { getToken } from '@/utils/token';
import { CvJobs, CvSource } from '@/consts/cv';
import { listSkill } from '@/services/lotus/skill';
import { userIdAndName } from '@/services/lotus/user';
import { UserStandards } from '@/consts/user';
import { listRank } from '@/services/lotus/rank';

export type FormValueType = {} & Partial<API.CvListItem>;

export type UpdateFormProps = {
  onCancel: () => void;
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  modalVisible: boolean;
  values?: Partial<API.CvListItem> | undefined;
};

const CreateUpdateCV: React.FC<UpdateFormProps> = ({
  modalVisible,
  onSubmit,
  onCancel,
  values,
}) => {
  const intl = useIntl();
  const [form] = Form.useForm();
  const { initialState } = useModel('@@initialState');
  const [users, setUsers] = useState<API.UserIdAndName>();
  const [disable, setDisable] = useState<boolean>(true);
  const authData = getToken();
  const token = authData.accessToken;
  const authHeader = `Bearer ${token}`;
  const [skills, setSkills] = useState<API.SkillList>();
  const [selectSkills, setSelectSkills] = useState<{ label: string, value: string, job: string }[]>([]);
  const [fullName, setFullName] = useState<string>("");
  const [validate, setValidate] = useState(false);
  const [cvLevel, setCvLevel] = useState(UserStandards);

  useEffect(() => {
    if (values?.id) {
      if (typeof values?.job === 'string') {
        setSelectSkills(fetchSkill(values?.job))
      }
      if (values?.name) {
        setFullName(convertName(values?.name));
      }
      if (values?.origin === 'GTUV') {
        setDisable(false)
      } else {
        setDisable(true);
      }
      setValidate(false)
      form.setFieldsValue(values);

    }
    else {
      setValidate(true);
    }
  }, [form, values]);
  useEffect(() => {
    async function fetchSkillAPI() {
      const dataSkill = await listSkill();
      const dataUsers = await userIdAndName();
      setUsers(dataUsers);
      setSkills(dataSkill);
    }
    fetchSkillAPI();
  }, [])

  const fetchSkill = (job?: string,) => {
    const rs: any = [];
    const data = skills?.data;
    if (data && data.length > 0) {
      for (const skill of data) {
        if (job && skill?.job === job) {
          rs.push({ label: skill?.code || '', value: skill?.id || '', job: skill?.job || '' });
        }
      }
    }
    return rs;
  };
  const fetchUser = (username?: string) => {
    const rs: any = [];
    const dataUsers: any = users;
    if (dataUsers && dataUsers.length > 0) {
      for (const name of dataUsers) {
        if (name !== null) {
          rs.push({ label: name?.username || '', value: name?.username || '' });
        }
      }
    }
    return rs;
  };

  const convertName = (str: string) => {
    str = str.replace(/\s+/g, ' ');
    str = str.trim();
    str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, "a");
    str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, "e");
    str = str.replace(/ì|í|ị|ỉ|ĩ/g, "i");
    str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, "o");
    str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, "u");
    str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, "y");
    str = str.replace(/đ/g, "d");
    str = str.replace(/À|Á|Ạ|Ả|Ã|Â|Ầ|Ấ|Ậ|Ẩ|Ẫ|Ă|Ằ|Ắ|Ặ|Ẳ|Ẵ/g, "A");
    str = str.replace(/È|É|Ẹ|Ẻ|Ẽ|Ê|Ề|Ế|Ệ|Ể|Ễ/g, "E");
    str = str.replace(/Ì|Í|Ị|Ỉ|Ĩ/g, "I");
    str = str.replace(/Ò|Ó|Ọ|Ỏ|Õ|Ô|Ồ|Ố|Ộ|Ổ|Ỗ|Ơ|Ờ|Ớ|Ợ|Ở|Ỡ/g, "O");
    str = str.replace(/Ù|Ú|Ụ|Ủ|Ũ|Ư|Ừ|Ứ|Ự|Ử|Ữ/g, "U");
    str = str.replace(/Ỳ|Ý|Ỵ|Ỷ|Ỹ/g, "Y");
    str = str.replace(/Đ/g, "D");

    str = str.replace(/ /g, "-").toLocaleLowerCase();
    return str;
  }

  const okText = values?.id
    ? { id: 'pages.searchTable.updateForm.update', defaultMessage: 'Cập nhật' }
    : { id: 'pages.searchTable.updateForm.create', defaultMessage: 'Tạo mới' };

  const titleText = values?.id
    ? intl.formatMessage({ id: 'pages.searchTable.createForm.updateCV', defaultMessage: 'Cập nhật CV' })
    : intl.formatMessage({ id: 'pages.searchTable.createForm.newCV', defaultMessage: 'Tạo CV' });

  useEffect(()=>{
    listRank().then((data) => {
      if (data.data) {
        const ranks = data.data.map((rank) => {
          return {
            label: rank.name || '',
            value: rank.code || '',
          };
        });
        setCvLevel(ranks);
      }
    });
  },[])

  return (
    <Modal
      title={titleText}
      visible={modalVisible}
      width="800px"
      onCancel={() => {
        onCancel();
      }}
      okText={intl.formatMessage(okText)}
      onOk={() => {
        form.submit();
      }}
    >
      <ProForm
        name="cvForm"
        submitter={false}
        autoFocusFirstInput
        form={form}
        onFinish={async (v: Record<string, any>) => {
          onSubmit(v as any, () => {
            form.resetFields();
          });
        }}
      >
        <div className={styles.display}>
          {/* field left */}
          <Form.Item style={{ width: '80%' }} >
            <div style={{ width: '90%' }}>
              <ProFormText
                fieldProps={{}}
                disabled
                name="code"
                label={intl.formatMessage({
                  id: 'pages.cv.createForm.code',
                  defaultMessage: 'Code'
                })}
              />
              <ProFormText
                fieldProps={{}}
                disabled
                initialValue={initialState?.currentUser?.username}
                name="importer"
                label={intl.formatMessage({
                  id: 'pages.cv.createForm.userCreate',
                  defaultMessage: 'Người nhập'
                })}
              />
              <ProFormText
                style={{ border: '#45a049' }}
                fieldProps={{
                  onChange: (v) => {
                    if (v?.target?.value)
                      setFullName(convertName(v?.target?.value))
                  }
                }}
                name="name"
                label={intl.formatMessage({
                  id: 'pages.cv.createForm.name',
                  defaultMessage: 'Tên'
                })}
                rules={[
                  {
                    required: validate,
                    message: (
                      <FormattedMessage
                        id="pages.request.createForm.requiredContent"
                        defaultMessage="Bạn cần điền trường này"
                      />
                    )
                  }
                ]}
              />
              <ProFormText
                fieldProps={{}}
                name="position"
                label={intl.formatMessage({
                  id: 'pages.cv.createForm.nominee',
                  defaultMessage: 'Vị trí ứng tuyển'
                })}
                rules={[
                  {
                    required: validate,
                    message: (
                      <FormattedMessage
                        id="pages.request.createForm.requiredContent"
                        defaultMessage="Bạn cần điền trường này"
                      />
                    )
                  }
                ]}
              />
              <ProFormSelect.SearchSelect
                name="job"
                mode="single"
                debounceTime={500}
                options={CvJobs}
                fieldProps={{
                  onChange: (value: any, _) => {
                    setSelectSkills(fetchSkill(value?.value))
                  }
                }}
                label={intl.formatMessage({
                  id: 'pages.cv.createForm.job',
                  defaultMessage: 'Ngành nghề'
                })}
                rules={[
                  {
                    required: validate,
                    message: (
                      <FormattedMessage
                        id="pages.request.createForm.requiredProjectLeader"
                        defaultMessage="Bạn cần chọn trường này"
                      />
                    )
                  }
                ]}
              />
            </div>
          </Form.Item>
          {/* field right */}
          <Form.Item style={{ width: '90%' }} >
            <div style={{ width: '90%' }}>
              <ProFormDatePicker
                fieldProps={{
                  style: { width: '100%' }
                }}
                disabled
                initialValue={new Date()}
                name="create_date"
                label={intl.formatMessage({
                  id: 'pages.cv.createForm.createAt',
                  defaultMessage: 'Ngày nhập'
                })}
              />
              <div>
                <ProFormText
                  fieldProps={{}}
                  name="birthday"
                  label={intl.formatMessage({
                    id: 'pages.cv.createForm.birthDay',
                    defaultMessage: 'Ngày sinh'
                  })}
                  placeholder={intl.formatMessage({
                    id: 'pages.request.createForm.birthday',
                    defaultMessage: 'DD/MM/YYYY',
                  })}
                  rules={[
                    {
                      required: validate,
                      message: (
                        <FormattedMessage
                          id="pages.request.createForm.birthday"
                          defaultMessage="DD/MM/YYYY"
                        />
                      )
                    }
                  ]}
                />
              </div>
              <ProFormText
                fieldProps={{
                }}
                name="phone"
                label={intl.formatMessage({
                  id: 'pages.cv.createForm.phone',
                  defaultMessage: 'Số điện thoại'
                })}
                rules={[
                  {
                    required: validate,
                    message: (
                      <FormattedMessage
                        id="pages.request.createForm.requiredContent"
                        defaultMessage="Bạn cần điền trường này"
                      />
                    )
                  }
                ]}
              />
              <ProFormText
                fieldProps={{}}
                name="email"
                label={intl.formatMessage({
                  id: 'pages.cv.createForm.email',
                  defaultMessage: 'Email'
                })}
                rules={[
                  {
                    required: validate,
                    message: (
                      <FormattedMessage
                        id="pages.request.createForm.requiredContent"
                        defaultMessage="Bạn cần điền trường này"
                      />
                    )
                  }
                ]}
              />
              <ProFormSelect.SearchSelect
                name="level"
                mode='single'
                debounceTime={500}
                options={cvLevel}
                label={intl.formatMessage({
                  id: 'pages.cv.createForm.level',
                  defaultMessage: 'Level'
                })}
                rules={[
                  {
                    required: validate,
                    message: (
                      <FormattedMessage
                        id="pages.request.createForm.requiredProjectLeader"
                        defaultMessage="Bạn cần chọn trường này"
                      />
                    )
                  }
                ]}
              />
            </div>
          </Form.Item>
        </div>
        <ProFormSelect.SearchSelect
          style={{ width: '95%' }}
          fieldProps={{

          }}
          mode="multiple"
          name="skills"
          label={intl.formatMessage({
            id: 'pages.cv.createForm.skill',
            defaultMessage: 'Kỹ năng'
          })}
          debounceTime={500}
          options={selectSkills}
          rules={[
            {
              required: validate,
              message: (
                <FormattedMessage
                  id="pages.request.createForm.requiredProjectLeader"
                  defaultMessage="Bạn cần chọn trường này"
                />
              )
            }
          ]}
        />
        <ProFormList name="cvHistory"
          initialValue={[{

          }]}
          label={intl.formatMessage({
            id: 'pages.cv.createForm.workHistory',
            defaultMessage: 'Lịch sử làm việc'
          })}
          min={1}
          style={{ width: '100%' }}
          creatorButtonProps={{ title: 'add', creatorButtonText: 'Add new item', style: { width: '95%' } }}
          deleteIconProps={{ tooltipText: 'Delete item', }}
          copyIconProps={false}
          alwaysShowItemLabel={false}
          itemRender={(dom, listMeta) => (
            <Card extra={dom.action} title={listMeta?.record?.name}>
              {dom.listDom}
            </Card>
          )}
        >
          {() => {
            return (
              <div style={{ display: 'flex', width: '51em', flexDirection: 'column' }}>
                {/* <ProForm.Group key='group' size={88} > */}
                <div style={{ display: 'flex', width: '100%' }}>
                  <Form.Item style={{ width: '100%' }}>
                    <div style={{ width: '90%' }}>
                      <ProFormText
                        name="companyName"
                        label={intl.formatMessage({
                          id: 'pages.cv.createForm.companyName',
                          defaultMessage: 'Tên công ty'
                        })}
                        rules={[
                          {
                            required: false,
                            message: (
                              <FormattedMessage
                                id="pages.request.createForm.requiredContent"
                                defaultMessage="Bạn cần điền trường này"
                              />
                            )
                          }
                        ]}
                      />
                      <ProFormDatePicker
                        fieldProps={{
                          style: { width: '100%' },
                          format: 'MM/YYYY',
                          picker: "month",
                        }}
                        name="startWorkDay"
                        label={intl.formatMessage({
                          id: 'pages.cv.createForm.startDate',
                          defaultMessage: 'Ngày bắt đầu'
                        })}
                        rules={[
                          {
                            required: false,
                            message: (
                              <FormattedMessage
                                id="pages.request.createForm.requiredContent"
                                defaultMessage="Bạn cần điền trường này"
                              />
                            )
                          }
                        ]}
                      />
                    </div>
                  </Form.Item>
                  <Form.Item style={{ width: '100%' }} >
                    <div style={{ width: '100%' }}>
                      <ProFormText
                        name="group"
                        label={intl.formatMessage({
                          id: 'pages.cv.createForm.group',
                          defaultMessage: 'Tập đoàn'
                        })}
                        placeholder={intl.formatMessage({
                          id: 'pages.cv.createForm.group',
                          defaultMessage: 'Tập đoàn'
                        })}
                      />
                      <ProFormDatePicker
                        fieldProps={{
                          style: { width: '100%' },
                          picker: "month",
                          format: 'MM/YYYY'
                        }}
                        name="entryDate"

                        label={intl.formatMessage({
                          id: 'pages.cv.createForm.endDate',
                          defaultMessage: 'Ngày kết thúc'
                        })}
                        rules={[
                          {
                            required: false,
                            message: (
                              <FormattedMessage
                                id="pages.request.createForm.requiredContent"
                                defaultMessage="Bạn cần điền trường này"
                              />
                            )
                          }
                        ]}
                      />
                    </div>
                  </Form.Item>
                </div>
                {/* </ProForm.Group> */}
                <div style={{ width: '100%' }}>
                  <ProFormTextArea
                    name='note'
                    fieldProps={{}}
                    labelCol={{ span: 6 }}
                    wrapperCol={{ span: 24 }}
                    style={{ width: '95%' }}
                    label={intl.formatMessage({
                      id: 'pages.cv.detail.note',
                      defaultMessage: 'Ghi chú',
                    })}
                    placeholder={intl.formatMessage({
                      id: 'pages.cv.detail.note',
                      defaultMessage: 'Ghi chú',
                    })}
                  />
                </div>
              </div>
            )
          }}
        </ProFormList>
        <div className={styles.display}>
          <Form.Item style={{ width: '80%' }} >
            <div style={{ width: '90%' }}>
              <ProFormSelect.SearchSelect
                style={{ width: '100%' }}
                fieldProps={{
                  onChange: (value: any, option) => {
                    if (value?.value && value?.value === "GTUV") {
                      setDisable(false);
                    } else {
                      setDisable(true)
                    }
                  },
                }}
                mode="single"
                name="origin"
                label={intl.formatMessage({
                  id: 'pages.cv.createForm.source',
                  defaultMessage: 'Nguồn'
                })}
                debounceTime={500}
                options={CvSource}
                rules={[
                  {
                    required: validate,
                    message: (
                      <FormattedMessage
                        id="pages.request.createForm.requiredProjectLeader"
                        defaultMessage="Bạn cần chọn trường này"
                      />
                    )
                  }
                ]}
              />
            </div>
          </Form.Item>
          <Form.Item style={{ width: '90%' }} >
            <div style={{ width: '90%' }}>
              <ProFormSelect.SearchSelect
                style={{ width: '100%' }}
                fieldProps={{
                }}
                disabled={disable}
                mode="single"
                name="referral"
                label={intl.formatMessage({
                  id: 'pages.cv.createForm.referrerName',
                  defaultMessage: 'Tên người giới thiệu'
                })}
                debounceTime={500}
                options={fetchUser(users?.username)}
                rules={[
                  {
                    required: false,
                    message: (
                      <FormattedMessage
                        id="pages.request.createForm.requiredProjectLeader"
                        defaultMessage="Bạn cần chọn trường này"
                      />
                    )
                  }
                ]}
              />
            </div>

          </Form.Item>
        </div>
        <div style={{ width: '95%' }}>
          <ProFormTextArea
            name='note'
            fieldProps={{}}
            labelCol={{ span: 6 }}
            wrapperCol={{ span: 24 }}
            style={{ width: '95%' }}
            label={intl.formatMessage({
              id: 'pages.cv.createForm.comment',
              defaultMessage: 'Nhận xét của tuyển dụng',
            })}
            placeholder={intl.formatMessage({
              id: 'pages.cv.createForm.placeholder.comment',
              defaultMessage: 'Số năm kinh nghiệm, level,...',
            })}
          />
        </div>

        <ProFormUploadButton
          title="upload"
          name="cvs"
          label={intl.formatMessage({
            id: 'pages.cv.createForm.cv',
            defaultMessage: 'Nhận xét của tuyển dụng',
          })}
          max={5}
          fieldProps={{
            name: 'file',
            listType: "picture-card",
            headers: { Authorization: authHeader }
          }}
          action={`${API_URL}/files/upload-file-pdf/cvs/${fullName}`}
          extra="select file pdf and word (max.5)"
        />

        <ProFormUploadButton
          title="upload"
          name="certificaties"
          label={intl.formatMessage({
            id: 'pages.cv.createForm.certificate',
            defaultMessage: 'Nhận xét của tuyển dụng',
          })}
          max={20}
          fieldProps={{
            name: 'file',
            listType: "picture-card",
            headers: { Authorization: authHeader }
          }}
          action={`${API_URL}/files/upload-file-pdf/cvs/${fullName}`}
          extra="select file pdf and word (max.20)"
        />
      </ProForm>
    </Modal>
  );
};
export default CreateUpdateCV;
