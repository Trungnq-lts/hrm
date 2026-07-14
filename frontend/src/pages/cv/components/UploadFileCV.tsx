import React, { useState } from 'react';
import { useIntl } from 'umi';
import { Modal, Form } from 'antd';
import { Button, message } from 'antd';
import { addListCv } from '@/services/lotus/cv';

export type FormValueType = {} & Partial<API.RequestListItem>;
export type UploadFileCvProps = {
	onCancel: () => void;
	modalVisible: boolean;
};

const UploadFileCV: React.FC<UploadFileCvProps> = ({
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
		const hide = message.loading(intl.formatMessage({ id: 'component.message.updateing', defaultMessage: 'Đang cập nhật...' }));
		try {
			await addListCv(formData);
			hide();
			message.success(intl.formatMessage({ id: 'component.message.addedSuccessfully', defaultMessage: 'Thêm mới nhân viên thành công!' }));
			setUploading(false);
			return true;
		} catch (error) {
			hide();
			message.error(intl.formatMessage({ id: 'component.message.updatedError', defaultMessage: 'Cập nhật bị lỗi. Xin thử lại!' }));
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

export default UploadFileCV;


