import { TypeUser } from '@/consts/user';
import { VerticalAlignBottomOutlined } from '@ant-design/icons';
import { Button, Tooltip } from 'antd';
import { memo, useMemo } from 'react';
import { CSVLink } from 'react-csv';
interface ExportListUserBtnProps {
    users: API.UserListItem[],
    departments: API.DepartmentList;
}

const headers = [
    {
        label: "Công ty",
        key: "company"
    },
    {
        label: "Phòng ban",
        key: "department"
    },
    {
        label: "Tên đăng nhập",
        key: "username"
    },
    {
        label: "Họ và tên",
        key: "fullName"
    },
    {
        label: "email",
        key: "email"
    },
    {
        label: "Trạng thái",
        key: "status"
    },
    {
        label: "Chức danh",
        key: "position"
    },
    {
        label: "Loại nhân viên",
        key: "type"
    },
    {
        label: "Quyền",
        key: "role"
    },
    {
        label: "Ngày bắt đầu",
        key: "startAt"
    },
    {
        label: "Quản lý",
        key: "manager"
    },
    {
        label: "Ngày sinh",
        key: "birthday"
    },
];

const userStatus ={
    active:'Đang hoạt đông',
    deactivated:'Ngừng hoạt động'
}
const ExportListUserBtn = ({ users, departments }: ExportListUserBtnProps) => {

    const currentTime = new Date().getTime()
    const data = useMemo(() => {
        return users.map(user => {
            const department = departments?.data?.find(department => department.id === user.departmentId)
            const contractHistoryActive = user?.contractHistory?.find(
                (contract: any) => contract?.isActive && new Date(contract?.startAt).getTime() <= currentTime && new Date(contract?.endAt).getTime() >= currentTime
            ) 
            return {
                company: department?.company?.name,
                department: department?.name,
                username: user?.username,
                fullName: user?.fullname,
                email: user?.email,
                status: user?.isActive ? userStatus?.active: userStatus.deactivated,
                position: user.position,
                type: TypeUser?.[contractHistoryActive?.status] || '-',
                role: user?.role?.name,
                startAt: user.startWorkDay,
                manager: user?.manager,
                birthday: user?.birthday,
            }
        })
    }, [users, departments])

    const fileName = `List_user_${currentTime}`
    return (
        <CSVLink filename={fileName} headers={headers} data={data || []}>
            <Tooltip title={'Export Users'}>
                <Button type="primary" icon={<VerticalAlignBottomOutlined />}>
                </Button>
            </Tooltip>
        </CSVLink>

    )
}

export default memo(ExportListUserBtn) 