import React, { useEffect } from 'react';
import { useIntl, FormattedMessage } from 'umi';
import ProForm, {
  ProFormSelect,
  ProFormText,
  ProFormTextArea,
} from '@ant-design/pro-form';
import { Modal, Form, Row, Col, message } from 'antd';
import { addFileToFolder } from '@/services/lotus/file';
import FileUploadBtn from './FileUploadBtn';
import { regexInputNotSpecialCharacter } from '@/utils/regex';
export type FormValueType = {} & Partial<API.RequestTicketListItem>;

export type UpdateFormProps = {
  onCancel: () => void;
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  modalVisible: boolean;
  values?: Partial<API.RequestTicketListItem> | undefined;
  users: API.UserIdAndName[];
};

const CreateUpdateRequest: React.FC<UpdateFormProps> = ({
  modalVisible,
  onSubmit,
  onCancel,
  values,
  users,
}) => {
  const intl = useIntl();
  const [form] = Form.useForm();

  useEffect(() => {
    if (values?.id) {
      form.setFieldsValue(values);
    } else {
      form.resetFields();
    }
  }, [form, values]);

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

  const okText = values?.id
    ? intl.formatMessage({
      id: 'pages.ticket.management.form.upadte',
      defaultMessage: 'Cập nhật',
    })
    : intl.formatMessage({
      id: 'pages.ticket.management.form.create',
      defaultMessage: 'Tạo mới',
    })

  const titleText = values?.id
    ? intl.formatMessage({
      id: 'pages.ticket.provide.type.update',
      defaultMessage: 'Cập nhật yêu cầu vé xe',
    })
    : intl.formatMessage({
      id: 'pages.ticket.provide.type.new',
      defaultMessage: 'Tạo mới yêu cầu vé xe',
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
      }}
      okText={okText}
      okButtonProps={{
        disabled: true
      }}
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
          const res = await handleCovertForm(v)
          onSubmit(res as FormValueType, () => {
            form.resetFields();
          });
        }}
      >
        <Row gutter={{ sm: 40 }}>
          <Col span={8}>
            <ProFormSelect.SearchSelect
              mode="single"
              name="userId"
              disabled
              debounceTime={500}
              options={fetchUser('')}
              label={intl.formatMessage({
                id: 'pages.ticket.management.table.user',
                defaultMessage: 'Tên đăng nhập',
              })}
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
              placeholder={intl.formatMessage({
                id: 'pages.ticket.management.table.user.placeholder',
                defaultMessage: 'VD: user1, member2...',
              })}
            />
          </Col>

          {values?.user?.fullname  && <Col span={8}>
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
                value: values?.user?.fullname
              }}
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
            />
          </Col>}

          <Col span={8}>
            <ProFormText
              label={intl.formatMessage({
                id: 'pages.ticket.management.table.vehicle',
                defaultMessage: 'Hãng xe',
              })}
              disabled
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
            />
          </Col>
          <Col span={8}>
            <ProFormText
              label={intl.formatMessage({
                id: 'pages.ticket.management.table.model',
                defaultMessage: 'Loại xe',
              })}
              disabled
              name="model"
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
                id: 'pages.ticket.management.table.model.placeholder',
                defaultMessage: 'VD: Honda, Toyota...',
              })}
            />
          </Col>
          <Col span={8}>
            <ProFormText
              label={intl.formatMessage({
                id: 'pages.ticket.management.table.color',
                defaultMessage: 'Màu sắc',
              })}
              disabled
              name="color"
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
              placeholder={intl.formatMessage({
                id: 'pages.ticket.management.table.color.placeholder',
                defaultMessage: 'VD: Đen, Trắng...',
              })}
            />
          </Col>
          <Col span={8}>
            <ProFormText
              label={intl.formatMessage({
                id: 'pages.ticket.management.table.licensePlates',
                defaultMessage: 'Biển số xe',
              })}
              disabled
              name="licensePlates"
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
                id: 'pages.ticket.management.table.licensePlates.placeholder',
                defaultMessage: 'VD: 29L1-12345, 30M2-1234...',
              })}
            />
          </Col>
          <Col span={24}>
            <ProFormTextArea
              label={intl.formatMessage({
                id: 'pages.ticket.management.table.description',
                defaultMessage: 'Ghi chú',
              })}
              disabled
              name="description"
              placeholder={intl.formatMessage({
                id: 'pages.ticket.management.table.description.content',
                defaultMessage: 'Nội dung...',
              })}
            />
          </Col>
          <Col span={12}>
            <FileUploadBtn value={values && values?.vehicleRegistrationImage ? JSON.parse(values?.vehicleRegistrationImage) : undefined}
              label={<FormattedMessage
                id="pages.ticket.management.form.image.vehicleRegistration"
                defaultMessage='Chứng nhận đăng ký xe (mặt trước và mặt sau)'
              />}
              disable
              name="vehicleRegistrationImage"
            />

          </Col>
          <Col span={12}>
            <FileUploadBtn value={values && values?.citizenIdentificationImage ? JSON.parse(values?.citizenIdentificationImage) : undefined}
              label={<FormattedMessage
                id="pages.ticket.management.form.image.citizenIdentification"
                defaultMessage='Căn cước công dân (mặt trước và mặt sau)'
              />}
              disable
              name="citizenIdentificationImage"
            />
          </Col>

        </Row>
      </ProForm>
    </Modal>
  );
};

export default CreateUpdateRequest;
