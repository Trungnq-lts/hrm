import { AllocationStatus } from '@/consts/allocation';
import { reportResourceViewMode } from '@/consts/report';
import { listAllocationByUser, listUserCurrentAllocation } from '@/services/lotus/allocations';
import { Table } from 'antd';
import moment from 'moment';
import { useEffect, useMemo, useState } from 'react';
import { FormattedMessage, history, useParams } from 'umi';
import { configColumns } from './column';
import FilterBar from './filterBar';
import ModalDetail from './ModalDetail';
interface AllocationTableItem {
  data: API.UserAllocation[];
  count: number;
  page: number;
  pageCount: number;
  total: number;
  totalUnAllocate?: number;
  totalUnBill?: number;
}
const AllocationTable = () => {
  const [modalVisible, setModalVisible] = useState<boolean>(false);
  const [allocationSelected, setAllocationSelected] = useState<API.RequestListItem>();

  const columns = configColumns({
    handleSelected: (record) => {
      setAllocationSelected(record);
      setModalVisible(true)
    }
  });
  const initValueFilter = useMemo(() => {
    const query: any = history.location.query
    return {
      month: query?.month ?? moment().format('YYYY-MM'),
      pageSize: 20,
      current: 1,
      username: '',
      project: '',
      status: query?.status ?? AllocationStatus.All,
      department: query?.department ?? '',
      viewMode: reportResourceViewMode.overview,
      contractType: '',
      company: query?.company ?? '',
    };
  }, []);
  const [valueFilter, setValueFilter] = useState<API.UserAllocationParam>(initValueFilter);

  const handleChangeValueFilter = (value: API.UserAllocationParam) => {
    setValueFilter({ ...valueFilter, ...value });
  };

  const [dataTable, setDataTable] = useState<AllocationTableItem>();
  const [isLoading, setIsLoading] = useState(false);
  useEffect(() => {
    setIsLoading(true);
    if (valueFilter.viewMode === reportResourceViewMode.overview) {
      listUserCurrentAllocation(valueFilter)
        .then((data) => {
          setDataTable(data);
        })
        .finally(() => setIsLoading(false));
    } else {
      listAllocationByUser(valueFilter)
        .then((data) => {
          setDataTable(data);
        })
        .finally(() => setIsLoading(false));
    }
  }, [valueFilter]);
  return (
    <div>
      <FilterBar handleChangeFilter={handleChangeValueFilter} valueFilter={valueFilter} />
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        {valueFilter.viewMode === reportResourceViewMode.overview && valueFilter.status === AllocationStatus.UNALLOCATION && (
          <h4 style={{ fontSize: 18 }}>
            {<FormattedMessage id="pages.report.allocate.total" defaultMessage="Tổng" />}{' '}
            UnAllocate: {dataTable?.totalUnAllocate} (Effort)
          </h4>
        )}
        {valueFilter.viewMode === reportResourceViewMode.overview && valueFilter.status === AllocationStatus.UNBILL && (
          <h4 style={{ fontSize: 18, marginLeft: 20 }}>
            {<FormattedMessage id="pages.report.allocate.total" defaultMessage="Tổng" />}{' '}
            UnBillable: {dataTable?.totalUnBill} (Effort){' '}
          </h4>
        )}
      </div>
      <Table
        bordered
        columns={columns}
        dataSource={dataTable?.data}
        loading={isLoading}
        rowKey={'username'}
        pagination={{
          current: valueFilter.current,
          pageSize: valueFilter.pageSize,
          total: dataTable?.total || dataTable?.data?.length,
          onChange: (page, pageSize) => {
            handleChangeValueFilter({ current: page, pageSize });
          },
          showSizeChanger: true,
          pageSizeOptions: [10, 20, 50, 100],
          showTotal: (total, [start, end]) => {
            return (
              <span>
                {start} - {end} of {total} Item
              </span>
            );
          },
        }}
      />
      <ModalDetail
        userId={allocationSelected?.userId}
        data={allocationSelected}
        modalVisible={modalVisible}
        onCancel={() => setModalVisible(false)}
      />
    </div>
  );
};
export default AllocationTable;
