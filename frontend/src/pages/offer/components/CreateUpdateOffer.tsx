import ProForm, { ProFormSelect, ProFormDigit, ProFormText } from "@ant-design/pro-form";
import { Form, Modal } from "antd";
import { useEffect, useState } from "react";
import { FormattedMessage, useIntl } from "umi";
export type FormValueTypeOffer = {} & Partial<API.OfferListItem>;
export type UpdateFormProps = {
  modalVisible: boolean;
  onCancel: () => void;
  values: API.OfferListItem | undefined;
  onSubmit: (values: FormValueTypeOffer, cb: () => void) => Promise<void>;
}
const CreateUpdateOffer: React.FC<UpdateFormProps> = ({
  modalVisible,
  onCancel,
  values,
  onSubmit,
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


  const title = (
    <FormattedMessage
      id='pages.offer.formAdd.title'
      defaultMessage='Tạo mới offer'
    />
  )
  const ButtonOK = (
    <FormattedMessage
      id='pages.offer.formAdd.BtnAdd'
      defaultMessage='Thêm'
    />
  )
  return (
    <Modal
      title={title}
      visible={modalVisible}
      width="900px"
      onCancel={() => {
        form.resetFields();
        onCancel();
      }}
      okText={ButtonOK}
      onOk={() => {
        form.submit();
      }}
    >
      <ProForm
        submitter={false}
        form={form}
        autoFocusFirstInput
        onFinish={async (v: Record<string, any>) => {
          onSubmit(v as FormValueTypeOffer, () => {
            form.resetFields();
          });
        }}
      >
        <div style={{ display: 'flex', width: '100%', minHeight: '400px' }}>
          <Form.Item style={{ width: '100%' }}>
            <div style={{ width: '90%' }}>
              <ProFormText
                hidden
                name="candidateId"
                label={intl.formatMessage({
                  id: 'pages.request.createForm.selectLeaderLabel',
                  defaultMessage: 'Select leader'
                })}
              />
              <ProFormText
                hidden
                name="status"
                label={intl.formatMessage({
                  id: 'pages.request.createForm.selectLeaderLabel',
                  defaultMessage: 'Select leader'
                })}
              />
              <ProFormText
                disabled
                fieldProps={{
                  value: `${values?.cv?.name ?? ''}`
                }}
                name="cvName"
                label={intl.formatMessage({
                  id: 'pages.offer.createForm.name',
                  defaultMessage: 'Name'
                })}
              />
              <ProFormDigit
                max={9999}
                label={intl.formatMessage({
                  id: 'pages.offer.formAdd.salary',
                  defaultMessage: 'Salary',
                })}
                name="salary"
              />
              <ProFormDigit
                max={9999}
                label={intl.formatMessage({
                  id: 'pages.offer.formAdd.salaryProbation',
                  defaultMessage: 'salaryProbation',
                })}
                name="salaryProbation"
              />
            </div>
          </Form.Item>
          <Form.Item style={{ width: '100%' }}>
            <div style={{ width: '90%' }}>

              <ProFormDigit
                label={intl.formatMessage({
                  id: 'pages.offer.formAdd.packitYear',
                  defaultMessage: 'packitYear',
                })}
                name="packitYear"
              />
              <ProFormDigit
                label={intl.formatMessage({
                  id: 'pages.offer.formAdd.commit',
                  defaultMessage: 'commit',
                })}
                name="commit"
              />
              <ProFormDigit
                label={intl.formatMessage({
                  id: 'pages.offer.formAdd.special',
                  defaultMessage: 'special',
                })}
                name="special"
              />
            </div>
          </Form.Item>
        </div>
      </ProForm>
    </Modal>
  );
};
export default CreateUpdateOffer;