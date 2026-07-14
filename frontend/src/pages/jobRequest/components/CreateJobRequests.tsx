import { Modal, Form, Card, InputNumber, Input, Checkbox } from 'antd';
import { useIntl, FormattedMessage, useModel } from 'umi';
import ProForm, { ProFormList, ProFormSelect, ProFormText, ProFormTextArea } from '@ant-design/pro-form';
import React, { useState, useEffect } from 'react'; //useRef
import { getCompany } from '@/services/lotus/company';
import { listProjectSelect } from '@/services/lotus/project';
import { listDepartment } from '@/services/lotus/departments';
import { listSkill } from '@/services/lotus/skill';
import { languages, levelJob } from '@/consts/jobs';
import { UserStandards } from '@/consts/user';
import { listRank } from '@/services/lotus/rank';
export type FormValueType = {} & Partial<API.JobListItem>;
export type UpdateFormProps = {
  onCancel: () => void;
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  modalVisible: boolean;
  values?: Partial<API.JobListItem> | undefined
}

const CreateJobRequests: React.FC<UpdateFormProps> = ({
  modalVisible,
  onSubmit,
  onCancel,
  values,
}) => {
  const intl = useIntl();
  const [form] = Form.useForm();
  const [listData, setListData] = useState([]);
  const [projectData, setProjectData] = useState([]);
  const { initialState } = useModel('@@initialState');
  const [selectDepartment, setSelectDepartment] = useState([]);
  const [departments, setDepartments] = useState<API.DepartmentList>();
  const [selectSkills, setSelectSkills] = useState<{ label: string, value: string, job: string }[]>([]);
  const [cvLevel, setCvLevel] = useState(UserStandards);

  const okText = values?.id
    ? intl.formatMessage({
      id: 'pages.searchTable.updateForm.update',
      defaultMessage: 'Cập nhật',
    })
    : intl.formatMessage({
      id: 'pages.searchTable.updateForm.create',
      defaultMessage: 'Tạo mới',
    });

  const titleText = values?.id
    ? intl.formatMessage({
      id: 'pages.add-request.detail.updateTitle',
      defaultMessage: 'Cập nhật yêu cầu tuyển dụng',
    })
    : intl.formatMessage({
      id: 'pages.add-request.detail.Create',
      defaultMessage: 'Tạo mới yêu cầu tuyển dụng',
    });

  useEffect(() => {
    Promise.resolve(getCompany()).then((data: any) => {
      setListData(data?.data.map((d: any) => {
        return { label: d?.name || '', value: d?.id || '' }
      }));
    });
    Promise.resolve(listSkill()).then((data: any) => {
      setSelectSkills(data?.data.map((d: any) => {
        return { label: d?.name || '', value: d?.id }
      }))
    });
    Promise.resolve(listProjectSelect()).then((data: any) => {
      setProjectData(data?.data.map((d: any) => {
        return { label: d?.title || '', value: d?.id || '' }
      }))
    })
  }, []);

  useEffect(() => {
    async function fetchDepartmentAPI() {
      const dataDepartment = await listDepartment();
      setDepartments(dataDepartment);
    }
    fetchDepartmentAPI();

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
  }, [])
  const fetchDataDepartment = (e: any) => {
    const rs: any = [];
    const data = departments?.data;
    if (data && data.length > 0) {
      for (const dp of data) {
        if (dp.company?.id === e) {
          rs.push({ label: dp?.code || '', value: dp?.id || '', job: dp?.name || '' });
        }
      }
    }
    return rs
  };
  useEffect(() => {
    if (values?.id) {
      setSelectDepartment(values?.department.code);
      const rs: any = [];
      const data = departments?.data;
      if (data && data.length > 0) {
        for (const dp of data) {
          if (dp.company?.id === values?.companyId) {
            rs.push({ label: dp?.code || '', value: dp?.id || '', job: dp?.name || '' });
          }
        }
      }
      setSelectDepartment(rs);
      const formData = {
        ...values,
        jobHistories: [
          {
            level: values?.level,
            name: values?.name,
            number: values?.number,
            skills: values?.jobSkills.map((v: any) => { return { label: v?.code, value: v?.id } }),
            languages: values?.languages.map((v: any) => { return { label: v, value: v } }),
            minMoney: values?.minMoney,
            maxMoney: values?.maxMoney,
            commissions: values?.commissions,
            priority: values?.priority,
            description: values?.jobDescription,
            request: values?.request,
            interest: values?.interest,
          }
        ]
      }
      form.setFieldsValue(formData);
    } else {
      form.resetFields();
    }
  }, [form, values]);

  return (
    <Modal
      title={titleText}
      visible={modalVisible}
      width="900px"
      onCancel={() => {
        onCancel();
      }}
      okText={okText}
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
          onSubmit(v as any, () => {
            form.resetFields();
          });
        }}
      >
        <div>
          <div style={{ display: 'flex', width: '105%' }}>
            <Form.Item style={{ width: '100%' }}>
              <div style={{ width: '90%' }}>
                <ProFormText
                  label={intl.formatMessage({
                    id: 'pages.add-request.detail.account',
                    defaultMessage: 'Tài Khoản'
                  })}
                  name="account"
                  initialValue={initialState?.currentUser?.username}
                  required={true}
                  disabled
                />
                <ProFormSelect
                  label={intl.formatHTMLMessage({
                    id: "pages.add-request.detail.company",
                    defaultMessage: 'Tên công ty'
                  })}
                  name="companyId"
                  options={listData}
                  rules={[
                    {
                      required: true,
                      message: (
                        <FormattedMessage
                          id="pages.request.createForm.requiredContent"
                          defaultMessage="Bạn cần điền trường này"
                        />
                      )
                    }
                  ]}
                  fieldProps={{
                    onChange: (e) => {
                      setSelectDepartment(fetchDataDepartment(e))
                    },
                  }}
                />
                <ProFormSelect<API.JobListItem>
                  name="departmentId"
                  options={selectDepartment}
                  label={intl.formatMessage({
                    id: 'pages.add-request.detail.department',
                    defaultMessage: 'Phòng ban'
                  })}
                  rules={[
                    {
                      required: true,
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
            <Form.Item style={{ width: '100%' }}>
              <div style={{ width: '90%' }}>
                <ProFormText
                  label={intl.formatMessage({
                    id: 'pages.add-request.detail.codejob',
                    defaultMessage: "Mã job ( Code Job )"
                  })}
                  name="code"
                  disabled
                />
                <ProFormText
                  label={intl.formatMessage({
                    id: 'pages.add-request.detail.vacancies',
                    defaultMessage: "Vị trí tuyển dụng"
                  })}
                  name="name"
                  rules={[
                    {
                      required: true,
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
                  mode='single'
                  name="projectId"
                  label={intl.formatMessage({
                    id: 'pages.add-request.detail.project',
                    defaultMessage: "Dự án"
                  })}
                  options={projectData}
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
              </div>
            </Form.Item>
          </div>
          <div>
            <div>
              <ProFormList
                name="jobHistories"
                initialValue={[{
                }]}
                min={1}
                style={{ width: '100%' }}
                creatorButtonProps={{
                  title: 'add',
                  creatorButtonText:
                    intl.formatMessage({
                      id: 'pages.add-request.detail.addCard',
                      defaultMessage: 'Thêm mới một thẻ'
                    }),
                  style: { width: '100%' }
                }}
                deleteIconProps={{ tooltipText: 'Delete item', }}
                copyIconProps={false}
                alwaysShowItemLabel={false}
                itemRender={(dom, listMeta) => (
                  <Card style={{ borderTop: '1px solid black' }} extra={dom.action} title={listMeta?.record?.name}>
                    {dom.listDom}
                  </Card>
                )}
              >
                {() => {
                  return (
                    <div style={{ width: '100%', flexDirection: 'column' }}>
                      <div style={{ display: 'flex', width: '105%' }}>
                        <Form.Item style={{ width: '100%' }}>
                          <div style={{ width: '90%' }}>
                            <ProFormSelect
                              label={intl.formatMessage({
                                id: 'pages.add-request.detail.level',
                                defaultMessage: 'Trình độ'
                              })}
                              placeholder=""
                              options={cvLevel}
                              name="level"
                              rules={[
                                {
                                  required: true,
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
                        <Form.Item style={{ width: '100%' }}>
                          <div style={{ width: '90%' }}>
                            <ProFormText
                              label={intl.formatMessage({
                                id: 'pages.add-request.detail.amount',
                                defaultMessage: 'Số lượng'
                              })}
                              placeholder=""
                              name="number"
                              rules={[
                                {
                                  required: true,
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
                      <div style={{ display: 'flex', width: '105%' }}>
                        <Form.Item style={{ width: '100%' }}>
                          <div style={{ width: '90%' }}>
                            <ProFormSelect.SearchSelect<API.SkillListItem>
                              name="skills"
                              label={intl.formatMessage({
                                id: 'pages.cv.createForm.skill',
                                defaultMessage: 'Kỹ năng chính'
                              })}
                              options={selectSkills}
                              rules={[
                                {
                                  required: true,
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
                        <Form.Item style={{ width: '100%' }}>
                          <div style={{ width: '90%' }}>
                            <ProFormSelect.SearchSelect
                              name="languages"
                              mode='multiple'
                              label={intl.formatMessage({
                                id: 'pages.cv.detail.language',
                                defaultMessage: "Ngôn ngữ"
                              })}
                              options={languages}
                              rules={[
                                {
                                  required: true,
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
                      <div style={{ display: 'flex', width: '105%' }}>
                        <Form.Item style={{ width: '100%' }}>
                          <div style={{ width: '90%' }}>
                            <ProForm.Item
                              name='money'
                              label={intl.formatMessage({
                                id: 'pages.add-request.detail.salary',
                                defaultMessage: 'Mức lương ( Triệu )'
                              })}
                              required={true}
                            >
                              <div style={{ display: 'flex', height: '32px', justifyContent: 'space-between' }}>
                                <div>
                                  <ProForm.Item
                                    name='minMoney'
                                    rules={[
                                      {
                                        required: true,
                                        message: (
                                          <FormattedMessage
                                            id="pages.request.createForm.requiredProjectLeader"
                                            defaultMessage="Bạn cần chọn trường này"
                                          />
                                        )
                                      }
                                    ]}
                                  >
                                    <InputNumber
                                      style={{ width: '180px' }}
                                      formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                      placeholder='Min'
                                    />
                                  </ProForm.Item>
                                </div>
                                <div>
                                  <h3>{" - "}</h3>
                                </div>
                                <div>
                                  <ProForm.Item
                                    name='maxMoney'
                                    rules={[
                                      {
                                        required: true,
                                        message: (
                                          <FormattedMessage
                                            id="pages.request.createForm.requiredProjectLeader"
                                            defaultMessage="Bạn cần chọn trường này"
                                          />
                                        )
                                      }
                                    ]}
                                  >
                                    <InputNumber
                                      style={{ width: '180px' }}
                                      formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                      placeholder='Max'
                                    />
                                  </ProForm.Item>
                                </div>
                              </div>
                            </ProForm.Item>
                          </div>
                        </Form.Item>
                        <Form.Item style={{ width: '100%' }}>
                          <div style={{ width: '90%' }}>
                            <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between' }}>
                              <div style={{ width: '110px' }}>
                                <ProForm.Item
                                  label={intl.formatMessage({
                                    id: 'pages.add-request.detail.commissions',
                                    defaultMessage: 'Hoa hồng'
                                  })}
                                  name="commissions"
                                >
                                  <InputNumber
                                    style={{ width: '100%' }}
                                    defaultValue={0}
                                    min={0}
                                    max={100}
                                    placeholder="%"
                                  />
                                </ProForm.Item>
                              </div>
                              <div style={{ width: '200px' }}>
                                <ProFormSelect
                                  label={intl.formatMessage({
                                    id: 'pages.add-request.detail.priority',
                                    defaultMessage: "Mức độ ưu tiên"
                                  })}
                                  name="priority"
                                  initialValue="LOW"
                                  options={levelJob.map((r: any) => r.value)}
                                />
                              </div>
                            </div>
                          </div>
                        </Form.Item>
                      </div>
                      <div>
                        <ProFormTextArea
                          label={intl.formatMessage({
                            id: 'pages.add-request.detail.description',
                            defaultMessage: 'Mô tả CV'
                          })}
                          name="description"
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
                        >
                        </ProFormTextArea>
                        <ProFormTextArea
                          label={intl.formatMessage({
                            id: 'pages.add-request.detail.request',
                            defaultMessage: 'Yêu cầu'
                          })}
                          name="request"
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
                        >
                        </ProFormTextArea>
                        <ProFormTextArea
                          label={intl.formatMessage({
                            id: 'pages.add-request.detail.interest',
                            defaultMessage: 'Quyền lợi'
                          })}
                          name="interest"
                        >
                        </ProFormTextArea>
                      </div>
                    </div>
                  )
                }}
              </ProFormList>
            </div>
          </div>
        </div>
      </ProForm >
    </Modal >
  )
}

export default CreateJobRequests;
