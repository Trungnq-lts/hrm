import React, { useEffect, useState } from 'react';
import { useIntl, FormattedMessage } from 'umi';
import ProForm, { ProFormDateRangePicker, ProFormSelect, ProFormTextArea } from '@ant-design/pro-form';
import { Modal, Form } from 'antd';
import styles from '../holiday.less';
import { HolidaySelect } from '@/consts/holiday';

export type FormValueType = {} & Partial<API.HolidayListItem>;

export type UpdateFormProps = {
  onCancel: () => void;
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  modalVisible: boolean;
  values?: Partial<API.HolidayListItem> | undefined;
};

const CreateUpdateRequest: React.FC<UpdateFormProps> = ({
  modalVisible,
  onSubmit,
  onCancel,
  values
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
      id: 'pages.createUpdateForm.updateHoliday',
      defaultMessage: 'Cập nhật cấu hình ngày lễ',
    })
    : intl.formatMessage({
      id: 'pages.createUpdateForm.newHoliday',
      defaultMessage: 'Tạo đối cấu hình ngày lễ',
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
      onOk={() => {
        form.submit();
      }}
    >
      <ProForm
        name="HolidayForm"
        submitter={false}
        autoFocusFirstInput
        form={form}
        onFinish={async (v: Record<string, any>) => {
          onSubmit(v as FormValueType, () => {
            form.resetFields();
          });
        }}
      >
        <div className={styles.display}>
          {/* field left */}
          <Form.Item style={{ width: '100%' }} name="field-left">
            <div style={{ width: '90%' }}>
              <ProFormDateRangePicker
                width={'md'}
                name="dateRange"
                label={intl.formatMessage({
                  id: 'pages.holiday.createUpdateForm.timeLabel',
                  defaultMessage: 'Thời gian',
                })}
                rules={[
                  {
                    required: true,
                    message: (
                      <FormattedMessage
                        id="pages.holiday.createUpdateForm.requiredTimeLeave"
                        defaultMessage="Bạn cần chọn trường này"
                      />
                    ),
                  },
                ]}
              />
            </div>
          </Form.Item>
          {/* field right */}
          <Form.Item style={{ width: '100%' }} name="field-right">
            <div style={{ width: '90%' }}>
              <ProFormSelect
                mode="single"
                allowClear={false}
                placeholder={intl.formatMessage({
                  id: 'pages.holiday.createUpdateForm.placeholderTypeLabel',
                  defaultMessage: 'Vui lòng chọn',
                })}
                options={HolidaySelect}
                name="type"
                label={intl.formatMessage({
                  id: 'pages.holiday.createUpdateForm.typeLabel',
                  defaultMessage: 'type',
                })}
                rules={[
                  {
                    required: true,
                    message: (
                      <FormattedMessage
                        id="pages.holiday.createUpdateForm.requiredSelectType"
                        defaultMessage="Bạn cần chọn trường này"
                      />
                    ),
                  },
                ]}
              />
            </div>
          </Form.Item>
        </div>
        <ProFormTextArea
          wrapperCol={{ span: 24 }}
          style={{ width: '100%' }}
          name="description"
          label={intl.formatMessage({
            id: 'pages.holiday.createUpdateForm.descriptionLabel',
            defaultMessage: 'Ghi chú',
          })}
          placeholder={intl.formatMessage({
            id: 'pages.holiday.createUpdateForm.placeholderDescriptionLabel',
            defaultMessage: 'Ghi chú',
          })}
          rules={[
            {
              required: true,
              message: (
                <FormattedMessage
                  id="pages.holiday.createUpdateForm.requiredDescription"
                  defaultMessage="Bạn cần điền trường này"
                />
              ),
            },
          ]}
        />
      </ProForm>
    </Modal>
  );
};

export default CreateUpdateRequest;
