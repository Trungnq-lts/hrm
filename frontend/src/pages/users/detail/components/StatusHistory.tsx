import { activeUnActiveTypeEmployee, addChangeContract, deleteTypeEmployee, getContractHistory, updateTypeEmployee } from "@/services/lotus/contract-history";
import { PlusOutlined } from "@ant-design/icons";
import { PageContainer } from "@ant-design/pro-components";
import { Button, message, Modal, Table } from "antd";
import { useEffect, useState } from "react";
import { useIntl } from "umi";
import { configColumns } from "./ContractHistoryTableColumn";
import CreateUpdateContractHistory from "./CreateUpdateCopntractHistory";

type props = {
	user: API.UserListItem;
}

const StatusHistory = ({ user }: props) => {
	const intl = useIntl();;
	const [isChangeData, setIsChangeData] = useState(false);
	const [changeContractModalVisible, setChangeContractModalVisible] = useState(false);
	const [contractHistory, setContractHistory] = useState<any>([]);
	const [selectedContract, setSelectedContract] = useState<API.ContractHistory>();
	const [loading, setIsLoading] = useState(false);
	const { username, id: userId } = user;
	useEffect(() => {
		if (username) {
			getContractHistory(username).then(dataContractHistory => {
				dataContractHistory?.sort((a: API.ContractHistory, b: API.ContractHistory) => new Date(a.startAt || '').getTime() - new Date(b.startAt || '').getTime())
				setContractHistory(dataContractHistory);
			})
		}
	}, [user, isChangeData]);

	const handleRefreshPage = () => {
		setIsChangeData(!isChangeData);
	};
	const handleChangeContract = (value: any, cb: () => void) => {
		const rq = { ...value, departmentId: value?.departmentId?.value || value?.departmentId, userId, username }
		setIsLoading(true)
		if (!selectedContract) {
			addChangeContract(rq).then(() => {
				message.success(
					intl.formatMessage({
						id: 'component.message.addedSuccessfully',
						defaultMessage: 'Thêm mới thành công!',
					}),
				);
				setChangeContractModalVisible(false);
				handleRefreshPage();
				cb();
			}).catch((error) => {
				message.error(
					intl.formatMessage({
						id: 'component.message.addedError',
						defaultMessage: 'Thêm mới bị lỗi. Xin thử lại!',
					}),
				);

			}).finally(() => setIsLoading(false))
		}
		else {
			updateTypeEmployee(selectedContract?.id || '', rq)
				.then(() => {
					message.success(
						intl.formatMessage({
							id: 'component.message.updated',
							defaultMessage: 'Cập nhật thành công!',
						}),
					);
					setChangeContractModalVisible(false);
					handleRefreshPage();
					cb();
				})
				.catch((error) => {
					message.error(
						intl.formatMessage({
							id: 'component.message.updatedError',
							defaultMessage: 'Cập nhật bị lỗi. Xin thử lại!',
						}),
					);
					console.log(error);
					return false;
				}).finally(() => setIsLoading(false));
		}
	};
	const handleActive = (e: API.ContractHistoryQueryParams, checked: boolean) => {
		if (userId && username) {
			const textConfirm = checked
				? {
					id: 'pages.searchTable.confirmActive',
					default: 'Kích hoạt loại hợp đồng này cho {name}?',
				}
				: {
					id: 'pages.searchTable.confirmUnActive',
					default: 'Hủy kích hoạt loại hợp đồng này cho {name}?',
				};
			Modal.confirm({
				title: intl.formatMessage(textConfirm, { name: e?.username }),
				onOk() {
					activeUnActiveTypeEmployee(e?.id || '', checked, userId).then(() => handleRefreshPage());
				},
			});
		}

	}

	const openConfirmDelete = (contractHistory: API.ContractHistory) => {
		Modal.confirm({
			title: intl.formatMessage({
				id: 'pages.searchTable.confirmDeleted',
				defaultMessage: 'Bạn chắc chắn muốn xóa!',
			}),
			onOk() {
				deleteTypeEmployee(contractHistory.id || '').then(() => {
					handleRefreshPage();
				});
			},
			onCancel() { },
		});
	};
	const columns = configColumns({
		handleActive,
		handleUpdate: (contractHistory) => {
			setSelectedContract(contractHistory);
			setChangeContractModalVisible(true)
		},
		handleDelete: openConfirmDelete
	})

	return (<PageContainer>
		<div style={{ textAlign: 'right', marginBottom: 10 }}>
			<Button
				onClick={() => {
					setSelectedContract(undefined)
					setChangeContractModalVisible(true);
				}}
				icon={<PlusOutlined />}
				type="primary"
				title="Thêm hợp đồng"
			>
				{intl.formatMessage({
					id: 'component.createConractHistory.createNewContract',
					defaultMessage: 'Thêm mới hợp đồng',
				})}
			</Button>
		</div>

		<Table columns={columns} dataSource={contractHistory} rowKey={'id'} pagination={false} />
		<CreateUpdateContractHistory
			modalVisible={changeContractModalVisible}
			userId={userId}
			username={username}
			data={selectedContract}
			onSubmit={async (value, cb) => {
				handleChangeContract(value, cb);
			}}
			isLoading={loading}
			onCancel={() => {
				setChangeContractModalVisible(false);
			}} />

	</PageContainer>)
}

export default StatusHistory;
