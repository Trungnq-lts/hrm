import { AllocationPlanStatus } from "@/consts/allocation";
import { reportPlan, updateVersionStatus } from "@/services/lotus/allocation-plans";
import { Modal, Row, Tooltip, message, Button } from "antd";
import { memo, useEffect, useMemo, useState } from "react";
import { FormattedMessage, useIntl } from "umi";
import TablePlan from "./TablePlan";
import ProForm, { ProFormTextArea } from "@ant-design/pro-form";
interface Props {
  projectId: string;
  isRefresh: boolean;
  refreshPage: () => void
}

const PlanTab = ({ projectId, refreshPage, isRefresh }: Props) => {
  const [projectData, setProjectData] = useState<any>();
  const [isChange, setIsChange] = useState(false);
  const intl = useIntl();
  useEffect(() => {
    reportPlan(projectId).then(data => setProjectData(data))
  }, [isChange, isRefresh])

  const handleRefreshPage = () => setIsChange(preState => !preState)

  const [activeVersion, pendingVersion] = useMemo(() => {
    return projectData?.versions || [null, null];
  }, [projectData])

  const [form] = ProForm.useForm();
  const [isVisible,setModalVisible] = useState(false)

  const handleSubmit = (values: any) => {
    updateVersionStatus(pendingVersion?.id || "", AllocationPlanStatus.REJECT, values?.reason).then(() => {
      message.success(intl?.formatMessage({ id: "pages.common.success", defaultMessage: "" }));
      refreshPage();
      handleRefreshPage();
      form?.resetFields();
      setModalVisible(false)
      })
      .catch(err => {
        message.error(intl.formatMessage({ id: 'pages.common.error' }));
      })
    }

  const handleApproveVersion = (versionId: string) => {
    Modal.confirm({
      title: intl.formatMessage({ id: 'pages.project.detail.tab.plan.approveQuestion', defaultMessage: "" }),
      onOk() {
        updateVersionStatus(versionId, AllocationPlanStatus.ACTIVE)
          .then(() => {
            message.success(intl.formatMessage({ id: 'pages.common.success' }));
            handleRefreshPage();
            refreshPage();
          })
          .catch(err => {
            if(err?.data?.data?.length){
              message.error(intl.formatMessage({id:"pages.project.detail.tab.plan.error",defaultMessage:""}))
            }
            else{
              message.error(intl.formatMessage({ id: 'pages.common.error' }));
            }
          })
      },
      onCancel() { },
      type: 'warning',
    });
  }
  return (
    <div>
      <div style={{ minHeight: 200, background: '#ffff', borderRadius: 5, padding: 10, marginBottom: 20 }}>
        <h2><FormattedMessage id={"pages.project.detail.tab.plan.activePlan"} defaultMessage="" /></h2>
        <TablePlan dataSource={activeVersion?.allocations || []} projectData={projectData} />
      </div>

      {pendingVersion &&
        <div style={{ minHeight: 200, background: '#ffff', borderRadius: 5, padding: 10 }}>
          <div>
            <Row justify="space-between" style={{ alignItems: 'center', fontSize: 16 }}>
              <div>
                <h2 style={{ margin: 0 }}><FormattedMessage id={"pages.project.detail.tab.plan.pendingPlan"} defaultMessage="" /></h2>
                <span><FormattedMessage id={"pages.project.detail.tab.plan.reason"} defaultMessage="reason" /> {pendingVersion?.reason}</span>
              </div>
              <div>
                <Tooltip title={<FormattedMessage id={"pages.project.detail.tab.plan.approve"} defaultMessage="" />}>
                  <Button onClick={() => handleApproveVersion(pendingVersion?.id)} type="primary" style={{ marginRight: 10 }} >Approve</Button>
                </Tooltip>
                <Tooltip title={<FormattedMessage id={"pages.project.detail.tab.plan.reject"} defaultMessage="" />}>
                  <Button onClick={() => setModalVisible(true)} type="danger" >Reject</Button>
                </Tooltip>
              </div>
            </Row>
            <TablePlan dataSource={pendingVersion?.allocations || []} projectData={projectData} />
          </div>
        </div>
      }
      <Modal title="Reject plan" onCancel={() => { setModalVisible(false); form?.resetFields() }} visible={isVisible} onOk={() => form?.submit()} okText="Submit">
        <ProForm form={form} onFinish={async (values) => handleSubmit(values)} submitter={false}>
          <ProFormTextArea label={<FormattedMessage id={"pages.project.detail.tab.plan.reasonReject"} defaultMessage="reason" />} name={"reason"} />
        </ProForm>

      </Modal>
    </div>

  )
}

export default memo(PlanTab);
