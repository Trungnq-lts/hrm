import { AllocationPlanStatus } from "@/consts/allocation";
import { updateVersionStatus } from "@/services/lotus/allocation-plans";
import ProForm, { ProFormTextArea } from "@ant-design/pro-form"
import { Modal, message } from "antd"
import { FormattedMessage, useIntl } from "umi";

interface Props {
  isVisible: boolean,
  setModalVisible: React.Dispatch<React.SetStateAction<boolean>>,
  versionData?: API.VersionItem;
  refreshPage: () => void;
}

const SubmitVersionModal = ({ isVisible, setModalVisible, versionData, refreshPage }: Props) => {
  const [form] = ProForm.useForm();
  const intl = useIntl();
  const handleSubmit = (values: any) => {
    updateVersionStatus(versionData?.id || "", AllocationPlanStatus.SUBMITTED, values?.reason).then(() => {
      message.success(intl?.formatMessage({ id: "pages.common.success", defaultMessage: "" }));
      refreshPage();
      form?.resetFields();
      setModalVisible(false)
    })
      .catch(err => {
        message.error(err?.message);
      })
  }

  return (
    <Modal title="Submit version" onCancel={() => { setModalVisible(false); form?.resetFields() }} visible={isVisible} onOk={() => form?.submit()} okText="Submit">
      <ProForm form={form} onFinish={async (values) => handleSubmit(values)} submitter={false}>
        <ProFormTextArea label={<FormattedMessage id={"pages.project.detail.tab.plan.reason"} defaultMessage="reason" />} name={"reason"} />
      </ProForm>

    </Modal>
  )
}

export default SubmitVersionModal
