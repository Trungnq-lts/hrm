import React, { useEffect, useState } from 'react';
import { useIntl, FormattedMessage } from 'umi';
import ProForm, { ProFormSelect, ProFormText } from '@ant-design/pro-form';
import { Modal, Form } from 'antd';

export type FormValueType = {} & Partial<API.CustomerListItem>;

export type UpdateFormProps = {
  onCancel: () => void;
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  modalVisible: boolean;
  values?: Partial<API.CustomerListItem> | undefined;
  markets?: any[]
}

const CreateUpdateRequest: React.FC<UpdateFormProps> = ({
  modalVisible,
  onSubmit,
  onCancel,
  values,
  markets,
}) => {

  const intl = useIntl();
  const [form] = Form.useForm();

  const marketMap = new Map();
  if (markets && markets.length > 0)
  for (const market of markets) {
    marketMap.set(`${market?.id}`, { text: `${market?.code}` });
  }

  useEffect(() => {
    if (values?.id) {
      const currentMarket = markets?.find(v=> v.id === values.marketId)
      currentMarket ? values.marketId = currentMarket.code : null
      form.setFieldsValue(values);
    } else {
      form.resetFields();
    }
  }, [form, values]);

  const okText = values?.id
    ? {
      id: 'pages.searchTable.updateForm.update',
      defaultMessage: 'Cập nhật',
    }
    : {
      id: 'pages.searchTable.updateForm.create',
      defaultMessage: 'Tạo mới',
    };

  const titleText = values?.id
    ? intl.formatMessage({
      id: 'pages.searchTable.createUpdateForm.updateCustomer',
      defaultMessage: 'Cập nhật đối tác',
    })
    : intl.formatMessage({
      id: 'pages.searchTable.createUpdateForm.newCustomer',
      defaultMessage: 'Tạo đối tác',
    });

  return (
    <Modal
      title={titleText}
      visible={modalVisible}
      width="800px"
      onCancel={() => {
        form.resetFields();
        onCancel();
      }}
      okText={intl.formatMessage(okText)}
      onOk={() => { form.submit() }}
    >
      <ProForm
        name="customerForm"
        submitter={false}
        autoFocusFirstInput
        form={form}
        onFinish={async (v: Record<string, any>) => {
          onSubmit(v as FormValueType, () => {
            form.resetFields();
          });
        }}
      >
        <div style={{ display: 'flex', width: '100%' }}>
          {/* field left */}
          <Form.Item style={{ width: '100%' }} name="field-left">
            <div style={{ width: '90%' }}>
              <ProFormText
                label={intl.formatMessage({
                  id: 'pages.customer.createUpdateForm.nameLabel',
                  defaultMessage: 'Tên đối tác',
                })}
                name="name"
                rules={[
                  {
                    required: true,
                    message: (
                      <FormattedMessage
                        id="pages.customer.createUpdateForm.requiredName"
                        defaultMessage="Bạn cần điền trường này"
                      />
                    ),
                  },
                ]}
              />
              <ProFormText
                fieldProps={{}}
                label={intl.formatMessage({
                  id: 'pages.customer.createUpdateForm.codeLable',
                  defaultMessage: 'Code',
                })}
                rules={[
                  {
                    required: true,
                    message: (
                      <FormattedMessage
                        id="pages.customer.createUpdateForm.requiredCode"
                        defaultMessage="Bạn cần điền trường này"
                      />
                    ),
                  },
                ]}
                name="code"
              />
            </div>
          </Form.Item>
          {/* field right */}
          <Form.Item style={{ width: '100%' }} name="field-right">
            <div style={{ width: '90%' }}>
              <ProFormText
                fieldProps={{}}
                label={intl.formatMessage({
                  id: 'pages.customer.createUpdateForm.companyLable',
                  defaultMessage: 'Công ty',
                })}
                rules={[
                  {
                    required: true,
                    message: (
                      <FormattedMessage
                        id="pages.customer.createUpdateForm.requiredCompany"
                        defaultMessage="Bạn cần điền trường này"
                      />
                    ),
                  },
                ]}
                name="company"
              />
              <ProFormSelect
                fieldProps={{}}
                label={intl.formatMessage({
                  id: 'pages.customer.createUpdateForm.marketLabel',
                  defaultMessage: 'Thị trường',
                })}
                rules={[
                  {
                    required: true,
                    message: (
                      <FormattedMessage
                        id="pages.customer.createUpdateForm.requiredMarket"
                        defaultMessage="Bạn cần điền trường này"
                      />
                    ),
                  },
                ]}
                name="marketId"
                valueEnum={marketMap}
              />
            </div>
          </Form.Item>
        </div>
      </ProForm>
    </Modal>
  );
};

export default CreateUpdateRequest;
