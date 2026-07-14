import React, { useEffect, useState } from 'react';
import { useIntl, FormattedMessage } from 'umi';
import ProForm, {
  ProFormCheckbox,
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-form';
import { Modal, Form, Row, Col, message, Checkbox } from 'antd';
import { addFileToFolder } from '@/services/lotus/file';
import FileUploadBtn from './FileUploadBtn';
import { regexInputNotSpecialCharacter } from '@/utils/regex';
import { getUserById } from '@/services/lotus/user';
import { TypeRequestTicket, requestTicketStatus } from '@/consts/ticket-request';
export type FormValueType = {} & Partial<API.TicketListItem>;
export type RecallFormValueType = {} & Partial<API.RequestTicketListItem>;

export type UpdateFormProps = {
  onCancel: () => void;
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  onRecall: (values: RecallFormValueType, cb: () => void) => Promise<void>;
  modalVisible: boolean;
  values?: Partial<API.TicketListItem> | undefined;
  users: API.UserIdAndName[];
};

const UpdateTicket: React.FC<UpdateFormProps> = ({
  modalVisible,
  onSubmit,
  onRecall,
  onCancel,
  values,
  users,
}) => {
  const intl = useIntl();
  const [form] = Form.useForm();
  const [selectUserId, setSelectUserId] = useState<string>(values?.userId ?? '')
  const [selectUserFullname, setSelectUserFullname] = useState<string>(values?.user?.fullname ?? '')
  const [disableField, setDisableField] = useState<boolean>(false)

  useEffect(() => {
    if (values?.id) {
      form.setFieldsValue(values);
    } else {
      form.resetFields();
    }
  }, [form, values]);

  useEffect(() => {
    const getFullname = async () => {
      const user = await getUserById(selectUserId)
      setSelectUserFullname(user?.fullname)
    }
    selectUserId != '' ? getFullname() : setSelectUserFullname('')
  }, [selectUserId])

  const fetchUser = (keywords: string) => {
    let rs: any = [];
    const res: any = users;
    if (res && res.length > 0) {
      for (const r of res) {
        rs.push({ label: r?.username || '', value: r?.id || 0 });
      }
      if (keywords) {
        rs = rs.filter((rs: { label: string }) => rs.label.toLocaleLowerCase().indexOf(keywords.toLocaleLowerCase()) !== -1);
      }
    }
    return rs;
  };

  const okText = intl.formatMessage({
    id: 'pages.ticket.management.form.upadte',
    defaultMessage: 'Cập nhật',
  })

  const titleText = intl.formatMessage({
    id: 'pages.ticket.management.update',
    defaultMessage: 'Cập nhật vé xe',
  })

  const handleCovertForm = async (v: any) => {
    const result = {
      ...v,
    }
    if (Array.isArray(result?.vehicleRegistrationImage)) {
      if (result?.vehicleRegistrationImage.length < 2) {
        message.error(intl.formatMessage({
          id: "component.message.errorImage",
          defaultMessage: "Bạn cần chọn 2 ảnh"
        }))
      }
      const vehicleRegistration: any[] = result?.vehicleRegistrationImage
      if (vehicleRegistration[0]?.originFileObj) {
        const res = await addFileToFolder(vehicleRegistration[0]?.originFileObj, 'ticket')
        vehicleRegistration[0] = res?.url
      } else {
        vehicleRegistration[0] = vehicleRegistration[0].url
      }
      if (vehicleRegistration[1]?.originFileObj) {
        const res = await addFileToFolder(vehicleRegistration[1]?.originFileObj, 'ticket')
        vehicleRegistration[1] = res?.url
      } else {
        vehicleRegistration[1] = vehicleRegistration[1].url
      }
      result.vehicleRegistrationImage = JSON.stringify({
        front: vehicleRegistration[0],
        back: vehicleRegistration[1]
      })
    }
    if (Array.isArray(result?.citizenIdentificationImage)) {
      if (result?.citizenIdentificationImage.length < 2) {
        message.error(intl.formatMessage({
          id: "component.message.errorImage",
          defaultMessage: "Bạn cần chọn 2 ảnh"
        }))
      }
      const citizenIdentification: any[] = result?.citizenIdentificationImage
      if (citizenIdentification[0]?.originFileObj) {
        const res = await addFileToFolder(citizenIdentification[0]?.originFileObj, 'ticket')
        citizenIdentification[0] = res?.url
      } else {
        citizenIdentification[0] = citizenIdentification[0].url
      }
      if (citizenIdentification[1]?.originFileObj) {
        const res = await addFileToFolder(citizenIdentification[1]?.originFileObj, 'ticket')
        citizenIdentification[1] = res?.url
      } else {
        citizenIdentification[1] = citizenIdentification[1].url
      }
      result.citizenIdentificationImage = JSON.stringify({
        front: citizenIdentification[0],
        back: citizenIdentification[1]
      })
    }
    return result
  }
  return (
    <Modal
      title={titleText}
      visible={modalVisible}
      forceRender={true}
      width="800px"
      onCancel={() => {
        form.resetFields();
        onCancel();
        setDisableField(false)
      }}
      okText={okText}
      onOk={() => {
        form.submit();
      }}
    >
      <ProForm
        name="ticketForm"
        submitter={false}
        autoFocusFirstInput
        form={form}
        onFinish={async (v: Record<string, any>) => {
          if (v.recall) {
            const res = { ...v, type: TypeRequestTicket.RETURN, status: requestTicketStatus.PENDING}
            onRecall(res as RecallFormValueType, () => {
              form.resetFields();
            });
          } else {
            const res = await handleCovertForm(v)
            onSubmit(res as FormValueType, () => {
              form.resetFields();
            });
          }
          setDisableField(false)
        }}
      >
        <Row gutter={{ sm: 40 }}>
          <Col span={8}>
            <ProFormText
              label={intl.formatMessage({
                id: 'pages.ticket.management.table.code',
                defaultMessage: 'Số vé xe',
              })}
              name="code"
              rules={[
                {
                  required: true,
                  message: (
                    <FormattedMessage
                      id="pages.ticket.management.form.rule"
                      defaultMessage="Bạn cần điền trường này"
                    />
                  ),
                },
              ]}              
              placeholder={intl.formatMessage({
                id: 'pages.ticket.management.table.code.placeholder',
                defaultMessage: 'VD: 123, 2A,...',
              })}
              disabled={disableField}
            />
          </Col>
          <Col span={8}>
            <ProFormSelect.SearchSelect
              mode="single"
              name="userId"
              debounceTime={500}
              options={fetchUser('')}
              label={intl.formatMessage({
                id: 'pages.ticket.management.table.user',
                defaultMessage: 'Tên đăng nhập',
              })}
              placeholder={intl.formatMessage({
                id: 'pages.ticket.management.table.user.placeholder',
                defaultMessage: 'VD: user1, member2...',
              })}
              fieldProps={{
                onSelect(value: any) {
                  setSelectUserId(value.value)
                },
                onClear() { setSelectUserFullname('')}
              }}
              disabled={disableField}
              rules={[
                {
                  required: true,
                  message: (
                    <FormattedMessage
                      id="pages.ticket.management.form.rule"
                      defaultMessage="Bạn cần điền trường này"
                    />
                  ),
                },
              ]} 
            />
          </Col>
          <Col span={8}>
            <ProFormText
              name="fullname"
              label={intl.formatMessage({
                id: 'pages.ticket.management.table.fullname',
                defaultMessage: 'Họ và tên',
              })}
              disabled
              placeholder={intl.formatMessage({
                id: 'pages.ticket.management.table.fullname.placeholder',
                defaultMessage: 'VD: Nguyễn Văn Nam,...',
              })}
              fieldProps={{
                value: selectUserFullname === '' ? values?.user?.fullname : selectUserFullname
              }}
              rules={[
                {
                  pattern: regexInputNotSpecialCharacter,
                  message: <FormattedMessage
                    id="pages.ticket.management.form.rule.character"
                    defaultMessage="Chỉ được sử dụng chữ cái và dấu cách"
                  />
                }
              ]}
            />
          </Col>
          <Col span={8}>
            <ProFormText
              label={intl.formatMessage({
                id: 'pages.ticket.management.table.vehicle',
                defaultMessage: 'Hãng xe',
              })}
              name="vehicle"
              placeholder={intl.formatMessage({
                id: 'pages.ticket.management.table.vehicle.placeholder',
                defaultMessage: 'VD: Honda, Yamaha,...',
              })}
              rules={[
                {
                  required: true,
                  message: (
                    <FormattedMessage
                      id="pages.ticket.management.form.rule"
                      defaultMessage="Bạn cần điền trường này"
                    />
                  ),
                },
                {
                  pattern: regexInputNotSpecialCharacter,
                  message: <FormattedMessage
                    id="pages.ticket.management.form.rule.character"
                    defaultMessage="Chỉ được sử dụng chữ cái và dấu cách"
                  />
                }
              ]}
              disabled={disableField}
            />
          </Col>
          <Col span={8}>
            <ProFormText
              label={intl.formatMessage({
                id: 'pages.ticket.management.table.model',
                defaultMessage: 'Loại xe',
              })}
              name="model"
              placeholder={intl.formatMessage({
                id: 'pages.ticket.management.table.model.placeholder',
                defaultMessage: 'VD: Wave, Grande, Exciter...',
              })}
              disabled={disableField}
              rules={[
                {
                  required: true,
                  message: (
                    <FormattedMessage
                      id="pages.ticket.management.form.rule"
                      defaultMessage="Bạn cần điền trường này"
                    />
                  ),
                },
              ]} 
            />
          </Col>
          <Col span={8}>
            <ProFormText
              label={intl.formatMessage({
                id: 'pages.ticket.management.table.color',
                defaultMessage: 'Màu sắc',
              })}
              name="color"
              placeholder={intl.formatMessage({
                id: 'pages.ticket.management.table.color.placeholder',
                defaultMessage: 'VD: Đen, Trắng...',
              })}
              rules={[
                {
                  required: true,
                  message: (
                    <FormattedMessage
                      id="pages.ticket.management.form.rule"
                      defaultMessage="Bạn cần điền trường này"
                    />
                  ),
                },
                {
                  pattern: regexInputNotSpecialCharacter,
                  message: <FormattedMessage
                    id="pages.ticket.management.form.rule.character"
                    defaultMessage="Chỉ được sử dụng chữ cái và dấu cách"
                  />
                }
              ]}
              disabled={disableField}
            />
          </Col>
          <Col span={8}>
            <ProFormText
              label={intl.formatMessage({
                id: 'pages.ticket.management.table.licensePlates',
                defaultMessage: 'Biển số xe',
              })}
              name="licensePlates"
              placeholder={intl.formatMessage({
                id: 'pages.ticket.management.table.licensePlates.placeholder',
                defaultMessage: 'VD: 29L1-12345, 30M2-1234...',
              })}
              disabled={disableField}
              rules={[
                {
                  required: true,
                  message: (
                    <FormattedMessage
                      id="pages.ticket.management.form.rule"
                      defaultMessage="Bạn cần điền trường này"
                    />
                  ),
                },
              ]} 
            />
          </Col>
          <Col span={24}>
            <ProFormTextArea
              label={intl.formatMessage({
                id: 'pages.ticket.management.table.description',
                defaultMessage: 'Ghi chú',
              })}
              name="description"
              placeholder={intl.formatMessage({
                id: 'pages.ticket.management.table.description.content',
                defaultMessage: 'Nội dung...',
              })}
              disabled={disableField}
            />
          </Col>
          <Col span={12}>
            <FileUploadBtn value={values && values?.vehicleRegistrationImage ? JSON.parse(values?.vehicleRegistrationImage) : undefined}
              label={<FormattedMessage
                id="pages.ticket.management.form.image.vehicleRegistration"
                defaultMessage='Chứng nhận đăng ký xe (mặt trước và mặt sau)'
              />}
              name="vehicleRegistrationImage"
              disabled={disableField}
            />

          </Col>
          <Col span={12}>
            <FileUploadBtn value={values && values?.citizenIdentificationImage ? JSON.parse(values?.citizenIdentificationImage) : undefined}
              label={<FormattedMessage
                id="pages.ticket.management.form.image.citizenIdentification"
                defaultMessage='Căn cước công dân (mặt trước và mặt sau)'
              />}
              name="citizenIdentificationImage"
              disabled={disableField}
            />
          </Col>
          <Col span={12}>
            <ProForm.Item
              name="recall"
              valuePropName='checked'
            >
              <Checkbox
                defaultChecked={false}
                onChange={e => {
                  if (e.target.checked) {
                    form.setFieldsValue(values)
                    setDisableField(true)
                  } else {
                    setDisableField(false)
                  }
                }}
              >
                <FormattedMessage
                  id="pages.ticket.management.recall"
                  defaultMessage='Tạo yêu cầu trả vé xe'
                />
              </Checkbox>
            </ProForm.Item>
          </Col>

        </Row>
      </ProForm>
    </Modal>
  );
};

export default UpdateTicket;
