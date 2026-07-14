import ProForm, { ProFormSelect, ProFormText, ProFormDatePicker } from "@ant-design/pro-form";
import { Form, Modal } from "antd";
import { FormattedMessage, useIntl } from "umi";
import { Status } from "./fakeData";
export type FormValueTypeOnBoard = {} & Partial<API.OnBoardListItem>;
export type UpdateFormProps = {
  currentRow: API.OnBoardListItem | undefined
  modalVisible: boolean;
  onCancel: () => void;
  values: API.OfferListItem | undefined;
  onSubmit: (values: FormValueTypeOnBoard, cb: () => void) => Promise<void>;
}
const CreateUpdateOnBoard: React.FC<UpdateFormProps> = ({
  modalVisible,
  onCancel,
  values,
  onSubmit,
  currentRow
}) => {
  const intl = useIntl();
  const [form] = Form.useForm();
  const ButtonOK = (
    <FormattedMessage
      id='pages.onBoard.update'
      defaultMessage='Cập nhật'
    />
  )
  return (
    <Modal
      title={ButtonOK}
      visible={modalVisible}
      width="850px"
      onCancel={() => {
        form.resetFields();
        onCancel();
      }}
      okText={ButtonOK}
      onOk={() => {
        form.submit();
      }}
    >
      <ProForm
        submitter={false}
        form={form}
        autoFocusFirstInput
        onFinish={async (v: Record<string, any>) => {
          onSubmit(v as FormValueTypeOnBoard, () => {
            form.resetFields();
          });
        }}
      >
        <div className="onBoard">
          <div style={{ width: '100%', minHeight: '400px', display: "flex" }}>
            <div style={{ width: '90%', marginRight: "1%" }}>
              <ProFormText
                name="probationary"
                label={intl.formatMessage({
                  id: 'pages.onBoard.period',
                  defaultMessage: 'thời gian thử việc'
                })}
                initialValue={currentRow?.probationary}
                required
              />
              <ProFormSelect
                name='status'
                label={intl.formatMessage({
                  id: 'pages.onBoard.status',
                  defaultMessage: 'status'
                })}
                options={Status}
                initialValue={currentRow?.status}
              />
            </div>
            <div style={{ width: '90%' }}>
              <ProFormDatePicker
                name="startAt"
                label={intl.formatMessage({
                  id: 'pages.onBoard.columns.startDay',
                  defaultMessage: 'Ngày bắt đầu'
                })}
                width={400}
                required
                initialValue={currentRow?.startAt}
              />
              <ProFormDatePicker
                name="endAt"
                label={intl.formatMessage({
                  id: 'pages.onBoard.columns.endDay',
                  defaultMessage: 'Ngày kết thúc'

                })}
                initialValue={currentRow?.endAt}
                width={400}
                required
              />
            </div>
          </div>
        </div>
      </ProForm>
    </Modal>
  );
};
export default CreateUpdateOnBoard;