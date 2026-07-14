
import { listCVs } from "@/services/lotus/cv";
import ProForm, { ProFormSelect, ProFormText } from "@ant-design/pro-form";
import { Form, Modal } from "antd";
import { useEffect, useState } from "react";
import { FormattedMessage, useIntl } from "umi";

export type FormValueTypeCandidate = {} & Partial<API.CandidateListItem>;

export type UpdateFormProps = {
  modalVisible: boolean;
  onCancel: () => void;
  values: API.JobListItem;
  onSubmit: (values: FormValueTypeCandidate, cb: () => void) => Promise<void>;
}

const CreateUserToJob: React.FC<UpdateFormProps> = ({
  modalVisible,
  onCancel,
  values,
  onSubmit,
}) => {
  const [Cvs, setCvs] = useState<API.CvList>();

  const [form] = Form.useForm();

  useEffect(() => {
    async function fetchCvAPI() {
      const DataCvShowTablet = await listCVs();
      setCvs(DataCvShowTablet);
    }
    fetchCvAPI()
  }, [])

  useEffect(() => {
    if (values?.id) {
      form.setFieldsValue(values);
    } else {
      form.resetFields();
    }
  }, [form, values]);

  const fetchCvLIST = () => {
    if (Cvs?.data?.length === 0)
      return null;
    return Cvs?.data && Cvs?.data.length > 0 && Cvs?.data.filter(cv => cv?.name && cv?.id).map(({ name, id }) => ({ label: name, value: id }))
  }

  const dataCV = fetchCvLIST();

  const intl = useIntl();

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
              <ProFormText
                label={intl.formatMessage({
                  id: 'pages.candidate.formAdd.labelJob',
                  defaultMessage: 'Tên Job',
                })}
                placeholder={values?.title}
                disabled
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
                fieldProps={{
                  onChange: (e: any) => { },
                }}
                name="cvIds"
                required={true}
                options={dataCV || undefined}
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

export default CreateUserToJob;