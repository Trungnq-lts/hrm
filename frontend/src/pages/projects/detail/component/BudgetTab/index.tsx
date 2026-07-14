import { eachMonthOfInterval, format } from "date-fns"
import { useEffect, useMemo, useState } from "react"
import { configColumns } from "./column"
import { Button, Modal, Row, Table, Tooltip, message } from "antd"
import { createNewVersion, getBudgetPlans } from "@/services/lotus/budget-plans"
import CreateUpdateModalForm from "./CreateUpdateModalForm"
import { PlusOutlined, WarningOutlined } from "@ant-design/icons"
import { FormattedMessage, useIntl } from "umi"
import Styles from '../style.less';
interface Props {
  project: API.ProjectListItem,
  isPM: boolean
}
const BudgetPlanTab = ({ project, isPM }: Props) => {
  const [budgetPlans, setBudgetPlans] = useState<any[]>([]);
  const [createUpdateModalVisible, setCreateUpdateModalVisible] = useState(false);
  const [selectedBudget, setSelectedBudget] = useState<API.BudgetPlanItem>()
  const intl = useIntl();
  const [loading, setLoading] = useState(false);
  const [isRefresh, setRefresh] = useState(false);

  const timeColumn = useMemo(() => {
    if (project?.startAt && project?.endAt) {
      const timeLine = eachMonthOfInterval({ start: new Date(project.startAt), end: new Date(project.endAt) })
      return timeLine?.map(time => {
        const timeString = format(time, 'MM/yyyy')
        return {
          title: timeString,
          dataIndex: timeString,
          date: time,
          align: 'center',
          render: (_: string, record: API.BudgetPlanItem) => {
            const effort = record?.[timeString]?.effort
            return <Tooltip title="double click to edit">
              <Button

                style={{ width: "100%" }}
                type="text"
                onDoubleClick={() => {
                  if (isPM) {
                    setSelectedBudget({ ...record?.[timeString] });
                    setCreateUpdateModalVisible(true);
                  }
                }}
              >{effort ?? 0}
              </Button>
            </Tooltip>
          },
        }
      })
    }
    return []
  }, [project])

  const refresh = () => setRefresh((pre) => !pre);
  useEffect(() => {
    setLoading(true)
    getBudgetPlans(project?.id || "")
      .then(data => setBudgetPlans(data))
      .finally(() => setLoading(false))
  }, [isRefresh])
  const column = configColumns(timeColumn);

  const createVersion = () => {
    Modal.confirm({
      title: intl.formatMessage({ id: "pages.project.detail.tab.budget.createVersionConfirm" }),
      type: "confirm",
      onOk: () => {

        createNewVersion(project?.id || "").then(() => {
          refresh();
          message.success(intl.formatMessage({ id: "pages.common.success", defaultMessage: "" }))
        })
          .catch(() => message.error(intl.formatMessage({ id: "pages.common.error", defaultMessage: "" })))

      },

    })
  }
  const isWarning = useMemo(() => {
    const currentBudget = budgetPlans?.find(budgetPlan => budgetPlan?.isActive);
    return currentBudget?.total > (project?.estimationEffort ?? 0)
  }, [budgetPlans, project])
  return (
    <div>
      {isWarning &&
        < Row style={{ padding: 20, background: "#ffffb8", borderRadius: 15, marginBottom: 10, alignItems: "flex-end" }}>
          <WarningOutlined style={{ fontSize: 22, color: "#fadb14", marginRight: 10 }} />
          <FormattedMessage id={"pages.project.detail.tab.budget.warning"} defaultMessage="" values={{effort:project?.estimationEffort}}/>
        </Row>
      }

      <Table
        rowKey={"version"}
        style={{ flex: 1 }}
        columns={column}
        dataSource={budgetPlans}
        pagination={false}
        bordered
        rowClassName={(record) => !record?.isActive ? Styles.rowDisable : ""}
        loading={loading} />
      <div style={{ textAlign: "end" }}>
        {isPM && <Tooltip title="add new row">
          <Button onClick={createVersion} type="dashed" icon={<PlusOutlined />}></Button>
        </Tooltip>}
      </div>
      <CreateUpdateModalForm
        visible={createUpdateModalVisible}
        setVisible={setCreateUpdateModalVisible}
        budget={selectedBudget}
        refresh={refresh}
      />
    </div >
  )
}
export default BudgetPlanTab
