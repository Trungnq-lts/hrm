import { formItemRule } from "@/utils/rules";
import ProForm, { ProFormDatePicker, ProFormTimePicker } from "@ant-design/pro-form";
import { Form, Modal } from "antd";
import { useEffect, useState } from "react";
import {  useIntl } from "umi";

export type CreateUserWorkingHourProps = {
  onCancel: () => void;
  onSubmit: (values: API.ContractHistory, cb: () => void) => Promise<void>;
  modalVisible: boolean;
  userId?: string;
  username?: string;
  data?: API.UserWorkingHourItem;
  isLoading?: boolean;
};

const CreateUserWorkingHourForm = ({
  modalVisible,
  onCancel,
  onSubmit,
  userId,
  username,
  data,
  isLoading,
}: CreateUserWorkingHourProps

) => {
  const [formChangeUserWorkingHour] = Form.useForm();
  const intl = useIntl();

  useEffect(() => {
    if (data) {
      formChangeUserWorkingHour.setFieldsValue({ ...data, userId: userId })
    }
  }, [data])

  const titleText = intl.formatMessage({
    id: (data?.id) ? 'pages.userWorkingHour.table.createUpdateForm.update' : 'pages.userWorkingHour.table.createUpdateForm.create',
    defaultMessage: (data?.id) ? 'Update User Working Hour' : 'Create User Working Hour',
  })

  return (
    <Modal
      visible={modalVisible}
      title={titleText}
      centered
      forceRender
      onCancel={() => {
        onCancel();
        formChangeUserWorkingHour.resetFields();
      }}
      okText={intl.formatMessage({
        id: 'pages.searchTable.updateForm.submit',
        defaultMessage: 'Submit',
      })}
      onOk={() => {
        formChangeUserWorkingHour.submit();
      }}
      confirmLoading={isLoading}
    >
      <ProForm
        name="addUserWorkingHour"
        layout="horizontal"
        submitter={false}
        autoFocusFirstInput
        form={formChangeUserWorkingHour}
        colon={false}
        labelCol={{ span: 6 }}
        wrapperCol={{ span: 18 }}
        onFinish={async (v: Record<string, any>) => {
          onSubmit(v, () => {
            formChangeUserWorkingHour.resetFields();
          });
        }}
      >
        <ProFormDatePicker
          width={'lg'}
          name="startAt"
          label={intl.formatMessage({
            id: 'pages.userWorkingHour.table.createUpdateForm.startAt',
            defaultMessage: 'Ngày bắt đầu',
          })}
          rules={[formItemRule.require(intl)]}
        />
        <ProFormDatePicker
          width={'lg'}
          name="endAt"
          label={intl.formatMessage({
            id: 'pages.userWorkingHour.table.createUpdateForm.endAt',
            defaultMessage: 'Ngày kết thúc',
          })}
          rules={[formItemRule.require(intl)]}
        />
        <ProFormTimePicker
          fieldProps={{
            style: { width: '100%' },
            showSecond: false,
            showNow: false
          }}
          label={intl.formatMessage({
            id: 'pages.userWorkingHour.table.createUpdateForm.startWorkingHour',
            defaultMessage: 'Giờ bắt đầu làm',
          })}
          name="startWorkingHour"
        />
        <ProFormTimePicker
          fieldProps={{
            style: { width: '100%' },
            showSecond: false,
            showNow: false
          }}
          label={intl.formatMessage({
            id: 'pages.userWorkingHour.table.createUpdateForm.endWorkingHour',
            defaultMessage: 'Giờ kết thúc',
          })}
          name="endWorkingHour"
        />
      </ProForm>
    </Modal>
  )
}

export default CreateUserWorkingHourForm;
