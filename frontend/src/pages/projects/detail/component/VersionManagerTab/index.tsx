
import { getPlanHistory } from "@/services/lotus/allocation-plans";
import { Empty, Tabs } from "antd";
import { format } from "date-fns";
import { useEffect, useState } from "react";
import { FormattedMessage, useIntl, useParams } from "umi";
import { Params } from "../..";
import TablePlan from "../PlanTab/TablePlan";
import { getColor } from "../helper";

interface Props {
  isRefresh: boolean;
  refreshPage: () => void;
  projectData: API.Project
}
const VersionManagerTab = ({ isRefresh, projectData }: Props) => {
  const projectId = useParams<Params>().id;
  const [items, setItems] = useState<API.VersionItem[]>([]);
  const intl = useIntl();

  useEffect(() => {
    getPlanHistory(projectId).then(data => setItems(data));
  }, [isRefresh])


  return (
    <div style={{ background: "#ffff", padding: 10, borderRadius: 5, minHeight: 600, marginBottom: 30}}>
      <Tabs
        type="line"
        tabPosition="left"
        tabBarStyle={{ minWidth: 100 }}
      >
        {
          items.map(item => {
            return (
              <Tabs.TabPane
                tab={<span>{intl.formatMessage({ id: 'pages.project.detail.tab.plan.version' }) + ` ${item?.version}`}</span>}
                key={item?.id}
                style={{ border: '1px solid #dddd', borderRadius: 5, padding: "10px", }}>
                <div>
                  <FormattedMessage id={"pages.project.detail.tab.version.status"} defaultMessage="" />
                  <span style={{ color: getColor(item?.status || ''), fontWeight: 600, fontSize: 18, letterSpacing: 1, textDecoration: 'underline', marginLeft: 5 }}>{item?.status}</span>
                </div>
                <div style={{ fontStyle: 'italic'}}><FormattedMessage id={"pages.project.detail.tab.lastUpdate"} defaultMessage="Last update"/>{format(new Date(item?.updatedAt || ""), "dd-MM-yyyy")}</div>
                <TablePlan dataSource={item?.allocations || []} projectData={projectData} />
              </Tabs.TabPane>
            )
          })
        }
      </Tabs>
      {!items?.length && <Empty />}
    </div>

  )
}

export default VersionManagerTab
