import React, { useState, useEffect, memo } from 'react';
import { Modal, message } from 'antd';
import type { RcFile, UploadProps } from 'antd/es/upload';
import type { UploadFile } from 'antd/es/upload/interface';
import { ProFormUploadButton } from '@ant-design/pro-form';
import { ApprovedImageType } from '@/consts/ticket';
import { FormattedMessage, useIntl } from 'umi';

const getBase64 = (file: RcFile): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });

const FileUploadBtn: React.FC<any> = ({ value, label, name, disabled }) => {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState('');
  const [previewTitle, setPreviewTitle] = useState('');
  const [fileList, setFileList] = useState<UploadFile[] | undefined>();
  const intl = useIntl();

  const handleCancel = () => setPreviewOpen(false);

  const handlePreview = async (file: UploadFile) => {
    if (!file.url && !file.preview) {
      file.preview = await getBase64(file.originFileObj as RcFile);
    }

    setPreviewImage(file.url || (file.preview as string));
    setPreviewOpen(true);
    setPreviewTitle(file.name || file.url!.substring(file.url!.lastIndexOf('/') + 1));
  };

  const handleChange: UploadProps['onChange'] = ({ fileList: newFileList }) => {
    setFileList(newFileList);
  }
  useEffect(() => {
    setFileList(value ? [{ url: value?.front } as UploadFile,
    { url: value?.back } as UploadFile] : undefined)
  }, [value])
  return (
    <>
      <ProFormUploadButton
        title='upload'
        label={label}
        name={name}
        max={2}
        fileList={fileList}
        onChange={handleChange}
        fieldProps={{
          multiple: true,
          maxCount: 2,
          name: 'file',
          listType: 'picture-card',
          onPreview: handlePreview,
          customRequest: ({ onSuccess }) => onSuccess("ok", undefined),
          beforeUpload: (file) => {
            const check = ApprovedImageType.includes(file.type);
            if (!check) {
              message.error(intl.formatMessage({
                id: "component.message.errorImageType",
                defaultMessage: "Bạn chỉ có thể tải lên ảnh định dạng JPG/PNG/JPEG"
              }))
              return false;
            } else {
              return true
            }
          },
        }}
        accept={ApprovedImageType.join(',')}
        rules={[{
          required: true,
          message: (
            <FormattedMessage
              id="pages.ticket.management.form.rule"
              defaultMessage="Bạn cần chọn trường này"
            />
          ),
        }]}
        disabled={disabled}
      />
      <Modal visible={previewOpen} title={previewTitle} footer={null} onCancel={handleCancel}>
        <img alt="example" style={{ width: '100%' }} src={previewImage} />
      </Modal>
    </>
  );
};

export default memo(FileUploadBtn);