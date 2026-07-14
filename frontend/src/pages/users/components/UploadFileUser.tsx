import React, { useState } from 'react';
import { useIntl } from 'umi';
import { Modal, Form } from 'antd';
import { Button, message } from 'antd';
import { addListUser, addListUserCollaborators, updateLeverUser } from '@/services/lotus/user';
import type { ResponseError } from 'umi-request';

export type FormValueType = {} & Partial<API.RequestListItem>;
export type UploadFileUserProps = {
	onCancel: () => void;
	modalVisible: boolean;
};

const UploadFileUser: React.FC<UploadFileUserProps> = ({
	modalVisible,
	onCancel,
}) => {
	const intl = useIntl();
	const [form] = Form.useForm();
	const [uploading, setUploading] = useState(false);
	const [selectedFile, setSelectedFile] = useState<any>();

	const onFileChange = (event: any) => {
		// Update the state
		setSelectedFile(event.target.files[0]);
	};

	// On file upload (click the upload button)
	const onFileUpload = async () => {
		setUploading(true);
		if (!selectedFile) {
			message.error(intl.formatMessage({ id: 'component.message.noFile', defaultMessage: 'Chưa có tệp nào.' }));
			return false;
		}
		// Create an object of formData
		const formData = new FormData();
		// Update the formData object
		formData.append('file', selectedFile);
		const fileName: string = selectedFile.name;

    
		// Details of the uploaded file
		// Request made to the backend api
		// Send formData object
		const hide = message.loading(intl.formatMessage({ id: 'component.message.updateing', defaultMessage: 'Đang cập nhật...' }));
		try {
			if ((fileName.search('LTS Nhân sự') !== -1) || (fileName.search('Member List Official_HR')) !== -1) {
				await addListUser(formData);
			} else if ((fileName.search('CTV List Official_HR')) !== -1) {
				await addListUserCollaborators(formData);
			} else if ((fileName.search('Level user')) !== -1) {
				await updateLeverUser(formData);
			}else {
				message.error(intl.formatMessage({ id: 'component.message.noFile.namefile', defaultMessage: 'Vui lòng chọn tiệp khác.Hoặc đổi tên tiệp của bạn thành "LTS Nhân sự.xlsx", "CTV List Official_HR.xlsx".' }));
				return false;
			}
			hide();
			message.success(intl.formatMessage({ id: 'component.message.addedSuccessfully', defaultMessage: 'Thêm mới nhân viên thành công!' }));
			setUploading(false);
			return true;
		} catch (error) {
			console.log('error', error);
			hide();
			message.error(intl.formatMessage({ id: 'component.message.updatedError', defaultMessage: 'Cập nhật bị lỗi. Xin thử lại!' }));
			const e = error as ResponseError<API.ResError>;
      const { data } = e;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg },{data:data?.data?.join(', ') }));
			setUploading(false);
			return false;
		}
	};

	return (
		<Modal
			cancelButtonProps={{ style: { display: 'none' } }}
			visible={modalVisible}
			width="350px"
			onOk={() => { onCancel() }}
			onCancel={() => { onCancel() }}
			forceRender={true}
		>
			<Form
				form={form}
				labelCol={{ span: 4 }}
				wrapperCol={{ span: 20 }}
				layout="vertical"
				name="noteForm"
			>
				<Form.Item>
					<input type="file" onChange={event => onFileChange(event)} style={{ width: 200 }} />
				</Form.Item>
				<Form.Item>
					<Button
						type="primary"
						onClick={onFileUpload}
						disabled={!selectedFile}
						loading={uploading}
						style={{ marginTop: 16 }}
					>
						{uploading ? 'Uploading' : 'Start Upload'}
					</Button>
				</Form.Item>
			</Form>
		</Modal>
	);
};

export default UploadFileUser;
