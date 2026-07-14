import { Table, Tag, Typography } from "antd"
import { configColumns } from "./column"
import { useMemo } from "react"
import { eachMonthOfInterval, format, isBefore, startOfMonth } from "date-fns"
interface Props {
  projectData: API.Project,
  dataSource: any[]
}
const { Text } = Typography;

const TablePlan = ({ projectData, dataSource }: Props) => {
  const timeColumn = useMemo(() => {
    if (projectData?.startAt && projectData?.endAt) {
      const timeLine = eachMonthOfInterval({ start: new Date(projectData.startAt), end: new Date(projectData.endAt) })
      return timeLine?.map(time => {
        const timeString = format(time, 'MM/yyyy')
        return {
          title: timeString,
          dataIndex: timeString,
          date: time,
          render: (text: string) => {
            return {
              props: {
                style: {
                  background:
                    Number(text) === 0
                      ? "#eeee"
                      : ""
                  ,
                },
              },
              children: <div>{Number(text) === 0 ? "" : text}</div>,
            };
          },
        }
      })
    }
    return []
  }, [projectData])
  const columns = configColumns(timeColumn)

  const total = useMemo(() => {
    const totalResource: any = {}
    const totalResourceByRate: any = {}
    let actualEffort = 0, etc = 0, etcByRateOfUser = 0, remaining = 0, etcByRateOfMonth = 0, sumTotal = 0, ot = 0, leave = 0,otByRate =0,leaveByRate =0;

    for (const data of dataSource) {
      otByRate += data?.totalOt && data?.rate ? data?.totalOt * data?.rate : 0;
      leaveByRate += data?.totalLeave && data?.rate ? data?.totalLeave * data?.rate : 0;
      leave += data?.totalLeave ?? 0;
      ot += data?.totalOt ?? 0;
      for (const month of timeColumn) {
        const isActual = isBefore(month.date, startOfMonth(new Date));
        if (isActual) {
          actualEffort += (Number(data[month?.dataIndex]) || 0)* (Number(data.rate));
        }
        else {
          etc += (Number(data[month?.dataIndex]) || 0) * (Number(data.rate));
        }
        totalResource[month?.dataIndex] = (Number(data[month?.dataIndex]) || 0) + (totalResource[month?.dataIndex] || 0);
        totalResourceByRate[month?.dataIndex] = (Number(data[month?.dataIndex]) || 0) * (data.rate || 0) + (totalResourceByRate[month?.dataIndex] || 0);
      }

      sumTotal += Number(data["total"]);
      etcByRateOfMonth += (Number(data["total"]) || 0) * (data.rate || 0);
      etcByRateOfUser += (Number(data["totalByRate"]) || 0);
    }
    actualEffort = actualEffort + otByRate - leaveByRate
    remaining = Number(projectData?.estimationEffort) - actualEffort;
    return { totalResource, totalResourceByRate, actualEffort, etc, remaining, etcByRateOfMonth, etcByRateOfUser, sumTotal, ot, leave,otByRate,leaveByRate };
  }, [dataSource, timeColumn, projectData?.estimationEffort])

  return (
    <div>
      <div style={{ marginBottom: 10, textAlign: 'right' }}>
        <Tag style={{ fontSize: 18, padding: 5, fontWeight: 500 }}>Estimation Effort: {projectData?.estimationEffort}</Tag>
        <Tag style={{ fontSize: 18, padding: 5, fontWeight: 500 }}>Spent Effort: {total?.actualEffort?.toFixed(1)}</Tag>
        <Tag style={{ fontSize: 18, padding: 5, fontWeight: 500 }} color={total?.remaining < 0 ? "#cf1322" : "#7cb305"}>Remaining effort: {total?.remaining?.toFixed(1)}</Tag>
        <Tag style={{ fontSize: 18, padding: 5, fontWeight: 500 }} color={total?.etc > Number(projectData?.estimationEffort) ? "#cf1322" : "#7cb305"}>ETC: {total?.etc?.toFixed(1)}</Tag>

      </div>
      <Table
        size="small"
        rowKey={(_, index) => index + ""}
        columns={columns}
        pagination={false}
        dataSource={dataSource || []}
        bordered
        summary={(pageData) => {
          const resource: number[] = [];
          const resourceByRate: number[] = [];
          for (const data in total?.totalResource) {
            resource.push(total?.totalResource?.[data])
          }
          for (const data in total?.totalResourceByRate) {
            resourceByRate.push(total?.totalResourceByRate?.[data])
          }
          if (pageData.length) return [
            <Table.Summary.Row key={1}>
              <Table.Summary.Cell index={0} colSpan={5}>Total</Table.Summary.Cell>
              <Table.Summary.Cell index={1} ><Text type="danger">{total?.ot?.toFixed(1)}</Text></Table.Summary.Cell>
              <Table.Summary.Cell index={1} ><Text type="danger">{total?.leave?.toFixed(1)}</Text></Table.Summary.Cell>
              {resource?.map((data, index) => <Table.Summary.Cell key={index} index={index + 5}><Text type="danger">{data?.toFixed(1)}</Text></Table.Summary.Cell>)}
              <Table.Summary.Cell index={20} ><Text type="danger">{total?.sumTotal?.toFixed(1)}</Text></Table.Summary.Cell>
              <Table.Summary.Cell index={21} ><Text type="danger">{total?.etcByRateOfUser?.toFixed(1)}</Text></Table.Summary.Cell>
            </Table.Summary.Row>,
            <Table.Summary.Row key={2}>
              <Table.Summary.Cell index={0} colSpan={5}>Total by rate</Table.Summary.Cell>
              <Table.Summary.Cell index={1} ><Text type="danger">{total?.otByRate?.toFixed(1)}</Text></Table.Summary.Cell>
              <Table.Summary.Cell index={1} ><Text type="danger">{total?.leaveByRate?.toFixed(1)}</Text></Table.Summary.Cell>
              {resourceByRate?.map((data, index) => <Table.Summary.Cell key={index} index={index + 5}><Text type="danger">{data?.toFixed(1)}</Text></Table.Summary.Cell>)}
              <Table.Summary.Cell index={21} ><Text type="danger">{total?.etcByRateOfMonth?.toFixed(1)}</Text></Table.Summary.Cell>
            </Table.Summary.Row>,
          ]
          return []
        }}
        scroll={{ x: 900 }}
      />
    </div>

  )
}
export default TablePlan
