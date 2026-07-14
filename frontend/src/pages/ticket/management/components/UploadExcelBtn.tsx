import { addListTicket } from "@/services/lotus/ticket";
import { Modal, message } from "antd"
import { useState } from "react";
import { FormattedMessage, useIntl } from "umi";
import type { ResponseError } from 'umi-request';

const UploadExcelBtn: React.FC<any> = ({ showInputExcel, onCancel, onReload }) => {
  const [selectedFile, setSelectedFile] = useState<any>();
  const intl = useIntl();

  const onFileChange = (event: any) => {
    setSelectedFile(event.target.files[0]);
  };

  //call api update
  const onFileUpload = async () => {
    if (!selectedFile) {
      message.error(
        intl.formatMessage({
          id: 'component.message.noFile',
          defaultMessage: 'Chưa có tệp nào.',
        }),
      );
      return false;
    }
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.creating',
        defaultMessage: 'Đang tạo....',
      }),
    );

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      hide();
      const success = await addListTicket(formData);
      success &&
        message.success(
          intl.formatMessage({
            id: 'component.message.addedSuccessfully',
            defaultMessage: 'Thêm mới thành công!',
          }),
        );
      return true;
    } catch (error) {
      hide();
      const e = error as ResponseError<API.ResError>;
      const { data } = e;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg}, { data: data?.data ?? '' }));
      return false;
    }
  };

  return (
    <Modal
      visible={showInputExcel}
      onCancel={() => {
        onCancel()
      }}
      onOk={() => {
        onFileUpload()
        onCancel()
        onReload()
      }}
      okText={<FormattedMessage id="pages.ticket.management.import.btn" defaultMessage="Tải lên" />}
    >
      <div style={{ paddingBottom: '10px' }}>
        {showInputExcel && (
          <div style={{ textAlign: "center" }}>
            <div style={{ paddingBottom: '20px' }}>
              <h3>
                <FormattedMessage
                  id="pages.ticket.management.import.text"
                  defaultMessage="Nhập danh sách dự án từ file excel của bạn."
                />
              </h3>
              <input type="file" onChange={event => onFileChange(event)} style={{ width: 200 }} />
            </div>
          </div>
        )}
      </div>
    </Modal>
  )
}

export default UploadExcelBtn