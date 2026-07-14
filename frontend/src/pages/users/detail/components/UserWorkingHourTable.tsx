import { PlusOutlined } from "@ant-design/icons";
import { PageContainer } from "@ant-design/pro-components";
import { Button, message, Modal, Table } from "antd";
import { useEffect, useState } from "react";
import { useIntl } from "umi";
import { createUserWorkingHour, deleteUserWorkingHour, getUserWorkingHours, updateUserWorkingHour } from "@/services/lotus/user-working-hours";
import { configWorkingHourColumns } from "./UserWorkingHourColumn";
import CreateUserWorkingHourForm from "./CreateUserWorkingHourForm";
import type { ResponseError } from 'umi-request';

type props = {
	user: API.UserListItem;
}

const UserWorkingHourTable = ({ user }: props) => {
	const intl = useIntl();;
	const [isChangeData, setIsChangeData] = useState(false);
	const [changeWorkingHourModalVisible, setChangeWorkingHourModalVisible] = useState(false);
	const [userWorkingHours, setUserWorkingHours] = useState<API.UserWorkingHourItem[]>([]);
	const [selectedUserWorkingHour, setSelectedUserWorkingHour] = useState<API.UserWorkingHourItem>();
	const [loading, setIsLoading] = useState(false);
	const { username, id: userId } = user;
	useEffect(() => {
    async function fetchUserAPI() {
      const dataUserWorkingHour = await getUserWorkingHours({userId});
      setUserWorkingHours(dataUserWorkingHour?.data ?? []);
    }
		if (userId) {
      fetchUserAPI();
		}
	}, [user, isChangeData]);

	const handleRefreshPage = () => {
		setIsChangeData(!isChangeData);
	};
	const handleChangeUserWorkingHour = (value: any, cb: () => void) => {
		const rq = { ...value, userId }
		setIsLoading(true)
		if (!selectedUserWorkingHour) {
			createUserWorkingHour(rq).then(() => {
				message.success(
					intl.formatMessage({
						id: 'component.message.addedSuccessfully',
						defaultMessage: 'Thêm mới thành công!',
					}),
				);
				setChangeWorkingHourModalVisible(false);
				handleRefreshPage();
				cb();
			}).catch((error) => {
				const e = error as ResponseError<API.ResError>;
				const { data } = e;
				message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg }));
				return false;

			}).finally(() => setIsLoading(false))
		}
		else {
			updateUserWorkingHour(selectedUserWorkingHour?.id || '', rq)
				.then(() => {
					message.success(
						intl.formatMessage({
							id: 'component.message.updated',
							defaultMessage: 'Cập nhật thành công!',
						}),
					);
					setChangeWorkingHourModalVisible(false);
					handleRefreshPage();
					cb();
				})
				.catch((error) => {
					const e = error as ResponseError<API.ResError>;
					const { data } = e;
					message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg }));
					return false;
				}).finally(() => setIsLoading(false));
		}
	};

	const openConfirmDelete = (userWorkingHour: API.UserWorkingHourItem) => {
		Modal.confirm({
			title: intl.formatMessage({
				id: 'pages.searchTable.confirmDeleted',
				defaultMessage: 'Bạn chắc chắn muốn xóa!',
			}),
			onOk() {
				deleteUserWorkingHour(userWorkingHour.id || '').then(() => {
					handleRefreshPage();
				});
			},
			onCancel() { },
		});
	};
	const columns = configWorkingHourColumns({
		handleUpdate: (userWorkingHour) => {
			setSelectedUserWorkingHour(userWorkingHour);
			setChangeWorkingHourModalVisible(true)
		},
		handleDelete: openConfirmDelete
	})

	return (<PageContainer>
		<div style={{ textAlign: 'right', marginBottom: 10 }}>
			<Button
				onClick={() => {
					setSelectedUserWorkingHour(undefined)
					setChangeWorkingHourModalVisible(true);
				}}
				icon={<PlusOutlined />}
				type="primary"
				title="Thêm khung giờ làm việc"
			>
				{intl.formatMessage({
					id: 'pages.searchTable.new',
					defaultMessage: 'Thêm mới',
				})}
			</Button>
		</div>

		<Table columns={columns} dataSource={userWorkingHours} rowKey={'id'} pagination={false} />
		<CreateUserWorkingHourForm
			modalVisible={changeWorkingHourModalVisible}
			userId={userId}
			username={username}
			data={selectedUserWorkingHour}
			onSubmit={async (value, cb) => {
				handleChangeUserWorkingHour(value, cb);
			}}
			isLoading={loading}
			onCancel={() => {
				setChangeWorkingHourModalVisible(false);
			}} />

	</PageContainer>)
}

export default UserWorkingHourTable;
