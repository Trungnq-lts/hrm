import { updateBudgetPlan } from "@/services/lotus/budget-plans";
import { formItemRule } from "@/utils/rules";
import ProForm, { ProFormText } from "@ant-design/pro-form";
import { Modal, message } from "antd";
import { useEffect } from "react";
import { useIntl } from "umi";

interface Props {
  visible: boolean,
  setVisible: React.Dispatch<React.SetStateAction<boolean>>
  budget?: API.BudgetPlanItem,
  refresh: () => void
}
const CreateUpdateModalForm = ({ visible, setVisible, budget, refresh }: Props) => {
  const [form] = ProForm.useForm();
  const intl = useIntl();
  const handleSubmit = async (values: API.BudgetPlanItem) => {
    if (budget) {
      updateBudgetPlan(budget.id || "", { ...budget, effort:Number(values.effort) })
        .then(() => {
          refresh();
          form.resetFields();
          setVisible(false)
          message.success(intl.formatMessage({ id: "pages.common.success", defaultMessage: "" }))
        })
        .catch(() => message.error(intl.formatMessage({ id: "pages.common.error", defaultMessage: "" })))
    }
  }
  useEffect(() => {
    form.setFieldsValue(budget)
  }, [budget])
  return (
    <Modal visible={visible} onCancel={() => { setVisible(false); form.resetFields() }} title="Create/update budget plan" okText={"Submit"} onOk={() => form.submit()}>
      <ProForm
        name="CreateVersion"
        layout="horizontal"
        submitter={false}
        autoFocusFirstInput
        form={form}
        colon={true}
        onFinish={handleSubmit}
        labelCol={{ span: 4 }}
        wrapperCol={{ span: 20 }}
      >
        <ProFormText
          name={"effort"}
          label={"Effort"}
          rules={[formItemRule.require(intl)]}
          fieldProps={{
            type: "number",
            min: 0
          }}
        />
      </ProForm>
    </Modal>
  )
}
export default CreateUpdateModalForm
