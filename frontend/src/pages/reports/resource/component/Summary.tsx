import { reportTypeTable } from "@/consts/report";
import { Table, Typography } from "antd";
const { Text } = Typography;
interface Props {
  pageData: readonly API.ResourceResponse[],
  viewMode: string;
}
const Summary = ({ pageData, viewMode }: Props) => {
  let totalPersonnel = 0, totalLeaves = 0, totalOt = 0, totalEmployee = 0, totalContractor = 0,
    totalEffort = 0, totalEffortByRate = 0, totalAllocated = 0, totalUnAllocate = 0;;
  pageData.forEach(({ personnel,
    leaves,
    ot,
    employee,
    contractor,
    total,
    totalByRate,
    allocated,
    unAllocate
  }) => {
    totalPersonnel += parseFloat(personnel);
    totalLeaves += parseFloat(leaves);
    totalOt += parseFloat(ot);
    totalEmployee += parseFloat(employee);
    totalContractor += parseFloat(contractor);
    totalEffort += parseFloat(total);
    totalEffortByRate += parseFloat(totalByRate);
    totalAllocated += parseFloat(allocated);
    totalUnAllocate += parseFloat(unAllocate);
  });
  return (
    <>
      <Table.Summary.Row>
        <Table.Summary.Cell index={0} colSpan={2}>Total</Table.Summary.Cell>
        <Table.Summary.Cell index={3}>
          <Text type="danger">{totalPersonnel}</Text>
        </Table.Summary.Cell>
        <Table.Summary.Cell index={4}>
          <Text type="danger">{totalLeaves?.toFixed(1)}</Text>
        </Table.Summary.Cell>
        <Table.Summary.Cell index={5}>
          <Text type="danger">{totalOt?.toFixed(1)}</Text>
        </Table.Summary.Cell>
        <Table.Summary.Cell index={6}>
          <Text type="danger">{totalEmployee?.toFixed(1)}</Text>
        </Table.Summary.Cell>
        <Table.Summary.Cell index={7}>
          <Text type="danger">{totalContractor?.toFixed(1)}</Text>
        </Table.Summary.Cell>
        <Table.Summary.Cell index={8}>
          <Text type="danger">{totalEffort?.toFixed(1)}</Text>
        </Table.Summary.Cell>
        <Table.Summary.Cell index={9}>
          <Text type="danger">{totalEffortByRate?.toFixed(1)}</Text>
        </Table.Summary.Cell>
        <Table.Summary.Cell index={10}>
          <Text type="danger">{totalAllocated?.toFixed(1)}</Text>
        </Table.Summary.Cell>
        {viewMode === reportTypeTable.department &&
          <Table.Summary.Cell index={11}>
            <Text type="danger">{totalUnAllocate?.toFixed(1)}</Text>
          </Table.Summary.Cell>}

      </Table.Summary.Row>

    </>
  );
}
export default Summary
