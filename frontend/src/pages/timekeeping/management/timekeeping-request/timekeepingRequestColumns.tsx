
import { TimekeepingErrorStatus } from "@/consts/timekeeping-error";
import { listDepartment } from "@/services/lotus/departments";
import { userManager } from "@/services/lotus/user";
import { CheckOutlined, CloseOutlined } from "@ant-design/icons";
import { ProColumns } from "@ant-design/pro-table";
import moment from "moment";
import React, { useEffect, useState } from "react";
import { FormattedMessage } from "umi";
import styles from '../index.style.less';
export const configColumnsRequest = (pa: {
  checkAccess: ACCESS.Check;
  listCompany: any;
  departments: any;
  onCreate: (e: API.TimeKeepingErrorListItem) => void;
  onConfirm: (e: API.TimeKeepingErrorListItem, type: String) => void;
  currentUser: API.CurrentUser | undefined;
}): ProColumns<API.TimeKeepingErrorListItem>[] => {
  const [departments, setDepartments] = useState<API.DepartmentList>();
  const [listDataDepartment, setListDataDepartment] = useState<any[]>([])
  const [listUserManager,setListUserManager] = useState<API.UserIdAndName[]>([])
  let listCompanyMap = new Map();
  for (const item of pa?.listCompany) {
    listCompanyMap.set(`${item?.value}`, item?.label)
  }
  useEffect(() => {
    async function fetchDepartmentAPI() {
      const dataDepartment = await listDepartment();
      setDepartments(dataDepartment);
      const dataListManager = await userManager();
      setListUserManager(dataListManager)
    }
    fetchDepartmentAPI();
  }, [])
  let listManagerMap = new Map();
  for ( const manager of listUserManager){
    listManagerMap.set(`${manager?.username}`,manager?.username)
  }
  const fetchDataDepartment = (e: any) => {
    const rs: any = [];
    const data = departments?.data;
    if (data && data.length > 0) {
      for (const dp of data) {
        if (dp.company?.id === e) {
          rs.push({ label: dp?.code || '', value: dp?.id || '' });
        }
      }
    }
    return rs
  };
  let listDepartmentMap = new Map();
  for (const item of listDataDepartment) {
    listDepartmentMap.set(`${item?.value}`, item?.label)
  }
  const dataColor = [
    {
      color: styles.pendingColor,
      status: TimekeepingErrorStatus.PENDING,
    },
    {
      color: styles.confirmColor,
      status: TimekeepingErrorStatus.CONFIRM,
    },
    {
      color: styles.rejectColor,
      status: TimekeepingErrorStatus.REJECTED,
    },
  ];
  const cols: ProColumns<API.TimeKeepingErrorListItem>[] = [
    {
      title: (
        <FormattedMessage
          id="pages.timekeeping.username"
          defaultMessage="Tên nhân viên"
        />
      ),
      dataIndex: 'username',
      hideInTable: false,
      width: 200,
    },
    {
      title: (
        <FormattedMessage
          id="pages.customer.createUpdateForm.companyLable"
          defaultMessage="Công ty"
        />
      ),
      dataIndex: 'companyId',
      hideInTable: true,
      valueType: 'select',
      fieldProps: {
        showSearch: true,
        onChange: (e: any) => {
          setListDataDepartment(fetchDataDepartment(e))
        },
      },
      valueEnum: listCompanyMap
    },
    {
      title: (
        <FormattedMessage
          id="pages.department.table.name"
          defaultMessage="Phòng ban"
        />
      ),
      dataIndex: 'department',
      hideInTable: true,
      valueType: 'select',
      fieldProps: {
        showSearch: true,
      },
      valueEnum: listDepartmentMap
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.timekeeping.manager"
          defaultMessage="Manager"
        />
      ),
      dataIndex: 'manager',
      valueType: 'select',
      hideInTable: true,
      fieldProps:{
        showSearch:true
      },
      valueEnum:listManagerMap
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.timekeeping.time"
          defaultMessage="Thời gian"
        />
      ),
      width: 250,
      valueType: 'dateMonth',
      dataIndex: 'time',
      render:(_, value) => {
        return value?.time ? moment(value?.time).format('DD/MM/YYYY') : ""
      }
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.timekeeping.errorType"
          defaultMessage="Loại lỗi"
        />
      ),
      dataIndex: 'type',
      valueType: 'text',
      hideInSearch: true,
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.timekeeping.reason"
          defaultMessage="Lý do"
        />
      ),
      dataIndex: 'reason',
      width: 400,
      hideInSearch: true
    },
    {
      title: (
        <FormattedMessage
          id="pages.cv.table.status"
          defaultMessage="Trạng thái"
        />
      ),
      dataIndex: 'leaderConfirm',
      hideInSearch: true,
      render: (_, value) => (
        <div className={dataColor.find((o) => o?.status === value?.leaderConfirm)?.color}> {value?.leaderConfirm} </div>
      ),
    },
    {
      title: (
        <FormattedMessage
          id="pages.request.createForm.noteReject"
          defaultMessage="Lý do từ chối"
        />
      ),
      valueType: 'text',
      hideInSearch: true,
      dataIndex: 'adminNote',
      render: (_, value) => [
        TimekeepingErrorStatus.REJECTED && value?.adminNote
      ]
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.customer.actionLabel"
          defaultMessage="Hành động"
        />
      ),
      dataIndex: 'option',
      hideInSearch: true,
      render: (_, record) => [
        <React.Fragment>
          <div style={{ display: "flex" }}>

            {(record?.leaderConfirm === TimekeepingErrorStatus.PENDING && pa?.checkAccess?.confirmTimekeepingErrorManagement && record?.userId !== pa?.currentUser?.id) && (
              <>
                <div title="Confirm">
                  <CheckOutlined
                    className={styles.iconConfirm}
                    onClick={() => {
                      pa.onConfirm(record, TimekeepingErrorStatus.CONFIRM);
                    }}
                  />
                </div>
                <div title="Reject">
                  <CloseOutlined
                    className={styles.iconReject}
                    onClick={() => {
                      pa.onConfirm(record, TimekeepingErrorStatus.REJECTED);
                    }}
                  />
                </div>
              </>
            )}
          </div>
        </React.Fragment>
      ]
    },
  ]
  return cols;
}