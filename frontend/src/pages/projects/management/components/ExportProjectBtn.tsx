
import { DATE_FORMAT } from '@/consts/report';
import { ProjectRoles } from '@/consts/roles';
import { DownloadOutlined } from '@ant-design/icons';
import moment from 'moment';
import { memo, useCallback, useMemo } from 'react';
import { CSVLink } from "react-csv";
interface ExportProjectBtnProps {
  projects?: API.ProjectListItem[],
  users?: API.UserIdAndName[]
}
const headers = [
  {
    label: "Tên dự án",
    key: "title"
  },
  {
    label: "Code dự án",
    key: "code"
  },
  {
    label: "Quản lý dự án",
    key: "pmUsername"
  },
  {
    label: "Khách hàng",
    key: "customer.name"
  },
  {
    label: "Estimation Effort",
    key: "estimationEffort"
  },
  {
    label: "Billable Effort",
    key: "billableEffort"
  },
  {
    label: "Trạng thái",
    key: "status"
  },
  {
    label: "Thời gian bắt đầu",
    key: "startAt"
  },
  {
    label: "Thời gian kết thúc",
    key: "endAt"
  },
  {
    label: "Ghi chú",
    key: "description"
  },
];
const ExportProjectBtn = ({ projects, users }: ExportProjectBtnProps) => {
  const getUserName = useCallback((userProjects: API.UserProjectItem[]) => {
    const pm = userProjects?.find(userProject => userProject.roleInProject === ProjectRoles.PM);
    if (pm) {
      return users?.find(user => user?.id === pm.userId)?.username
    }
    return ``
  }, [users])

  const data = useMemo(() => {
    return projects?.map(project => (
      {
        ...project,
        startAt: moment(project.startAt).format(DATE_FORMAT),
        endAt: moment(project.endAt).format(DATE_FORMAT),
        pmUsername: getUserName(project.userProjects || [])
      }
    ))
  }, [projects, getUserName])

  const fileName = useMemo(() => {
    return `List_Projects_${moment().format(DATE_FORMAT)}`
  }, [])

  return <CSVLink filename={fileName} title={fileName} headers={headers} data={data || []}><DownloadOutlined style={{ fontSize: 22, color: '#222222' }} /></CSVLink>
};

export default memo(ExportProjectBtn);
