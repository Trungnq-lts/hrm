import ProForm, { ProFormSelect } from "@ant-design/pro-form";
import { Form, Modal } from "antd";
import { useEffect, useState } from "react";
import { FormattedMessage, useIntl } from "umi";
import { listJobTable } from "@/services/lotus/cv";
export type FormValueTypeCandidate = {} & Partial<API.CandidateListItem>;
export type UpdateFormProps = {
  listRequest: API.CVQueryParams[];
  modalVisible: boolean;
  onCancel: () => void;
  values: API.CandidateCreateForm;
  onSubmit: (values: FormValueTypeCandidate, cb: () => void) => Promise<void>;
}
const ReUpCreateCV: React.FC<UpdateFormProps> = ({
  modalVisible,
  onCancel,
  values,
  onSubmit,
  listRequest
}) => {
  const intl = useIntl();
  const [dataJobRequests, setDataJobRequests] = useState([])
  const [form] = Form.useForm();
  useEffect(() => {
    Promise.resolve(listJobTable()).then((data: any) => {
      setDataJobRequests(data?.map((d: any) => {
        return { label: d?.title || '', value: d?.id || '' }
      }));
    })
  }, []);
  const listRequestNames = listRequest.map(v => {
    return { label: v?.name || '', value: v?.id || '' }
  })
  const title = (
    <FormattedMessage
      id={'pages.candidate.formAdd.title'}
      defaultMessage='Thêm Nhân Viên Vào Dự Án'
    />
  )
  const ButtonOK = (
    <FormattedMessage
      id={'pages.candidate.formAdd.BtnAdd'}
      defaultMessage='Thêm'
    />
  )
  return (
    <Modal
      title={title}
      visible={modalVisible}
      width="900px"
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
          onSubmit(v as FormValueTypeCandidate, () => {
            form.resetFields();
          });
        }}
      >
        <div style={{ display: 'flex', width: '100%', minHeight: '400px' }}>
          <Form.Item style={{ width: '100%' }}>
            <div style={{ width: '90%' }}>
              <ProFormSelect
                label={intl.formatMessage({
                  id: 'pages.candidate.formAdd.labelJob',
                  defaultMessage: 'Tên Job',
                })}
                name="jobRequestId"
                mode="single"
                options={dataJobRequests}
                required={true}
              />
            </div>
          </Form.Item>
          <Form.Item style={{ width: '100%' }}>
            <div style={{ width: '90%' }}>
              <ProFormSelect.SearchSelect
                label={intl.formatMessage({
                  id: 'pages.candidate.formAdd.labelCandidate',
                  defaultMessage: 'Tên Ứng Viên',
                })}
                initialValue={listRequestNames}
                name="cvIds"
                required={true}
                options={listRequestNames}
                rules={[
                  {
                    required: true,
                    message: (
                      <FormattedMessage
                        id="pages.holiday.createUpdateForm.requiredSelectType"
                        defaultMessage="Bạn cần chọn trường này"
                      />
                    ),
                  },
                ]}
              />
            </div>
          </Form.Item>
        </div>
      </ProForm>
    </Modal>
  );
};
export default ReUpCreateCV;