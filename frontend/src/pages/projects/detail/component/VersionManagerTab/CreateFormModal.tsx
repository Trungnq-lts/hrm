import { createVersions } from "@/services/lotus/allocation-plans";
import { formItemRule } from "@/utils/rules";
import ProForm, { ProFormDatePicker } from "@ant-design/pro-form";
import { Modal, message } from "antd";
import { useState } from "react";
import { FormattedMessage, useIntl } from "umi";
interface Props {
  modalVisible: boolean,
  setModalVisible: React.Dispatch<React.SetStateAction<boolean>>,
  projectId: string;
  handleRefreshPage: () => void;
}



const CreateFormModal = ({ modalVisible, setModalVisible, projectId, handleRefreshPage }: Props) => {
  const [form] = ProForm.useForm();
  const intl = useIntl();
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (values: any) => {
    setLoading(true);
    createVersions(projectId, values?.startDate)
      .then(() => {
        handleRefreshPage();
        setModalVisible(false);
        form.resetFields()
      })
      .then(() => message.success(intl?.formatMessage({id:"pages.common.success",defaultMessage:""})))
      .catch(() => message.error(intl?.formatMessage({id:"pages.common.error",defaultMessage:""})))
      .finally(() => setLoading(false))
  }

  return (
    <Modal
      title={<FormattedMessage id={"pages.project.detail.tab.version.createVersionTitle"} defaultMessage=""/>}
      visible={modalVisible}
      onCancel={() => setModalVisible(false)}
      onOk={() => form.submit()}
      centered
      confirmLoading={loading}
    >
      <ProForm
        name="CreateVersion"
        layout="horizontal"
        submitter={false}
        autoFocusFirstInput
        form={form}
        colon={false}
        labelAlign="left"
        onFinish={handleSubmit}
      >
        <ProFormDatePicker
          label={<FormattedMessage id={"pages.project.detail.tab.version.startDate"} defaultMessage=""/>}
          name={"startDate"}
          fieldProps={{
            disabledDate:(date)=>{
              return date && date.valueOf() <= Date.now();
            }
          }}
          rules={[formItemRule.require(intl)]}
        />
      </ProForm>
    </Modal>
  )
}
export default CreateFormModal
