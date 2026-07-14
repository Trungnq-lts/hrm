import ProForm, { ProFormSelect, ProFormDigit, ProFormText, ProFormCheckbox,ProFormRadio, ProFormDatePicker } from "@ant-design/pro-form";
import { Form, Modal } from "antd";
import { useEffect, useState } from "react";
import { FormattedMessage, useIntl } from "umi";
import { typeOfContact, directManagement } from "./fakeData";
export type FormValueTypeOnBoard = {} & Partial<API.OnBoardListItem>;
export type UpdateFormProps = {
  modalVisible: boolean;
  onCancel: () => void;
  values: API.OnBoardListItem | undefined;
  onSubmit: (values: FormValueTypeOnBoard, cb: () => void) => Promise<void>;
}
const CreateOnBoard: React.FC<UpdateFormProps> = ({
  modalVisible,
  onCancel,
  values,
  onSubmit,
}) => {
  const intl = useIntl();
  const [form] = Form.useForm();
  const [cvs, setCvs] = useState<API.OnBoardListItem[]>([]);

  useEffect(() => {
    if (values?.id) {
      form.setFieldsValue(values);
    } else {
      form.resetFields();
    }
  }, [form, values]);


  const fetchCV = () => {
    let rs: any = [];
    const dataCV = cvs;
    if (dataCV && dataCV.length > 0) {
      for (const cv of dataCV) {
        rs.push({ label: cv?.code || '', value: cv?.id || '', })
      }
    };
    return rs;
  }

  const ButtonOK = (
    <FormattedMessage
      id='pages.offer.formAdd.BtnAdd'
      defaultMessage='Thêm'
    />
  )
  return (
    <Modal
      title="Create"
      visible={modalVisible}
      width="850px"
      onCancel={() => {
        form.resetFields();
        onCancel();
      }}
      okText="submit"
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
        <div className="title" style={{textAlign:"center", background:"#03787c", padding:"1% 0"}}>
            <h1>Đánh giá nhân sự khi kết thúc hợp đồng</h1>
            <h1>(Assessment form after expired contract)</h1>
        </div>
       <h3 style={{marginTop:"1rem"}}><sup style={{color:"red", marginRight:'0.3rem',fontSize:'10px', fontWeight:"bold" }}>*</sup>Required</h3>
       <div style={{width: '100%', minHeight: '400px' }}>
        
        <Form.Item style={{ width: '100%' }}>
          <div style={{ width: '90%' }}>
          <ProFormText
            //   name="candidateId"
              label="Full-name (Họ và tên)"
              required
              width={800}
              placeholder="Enter your answer"
            />
            <ProFormText
            //   name="status"
              label="Account (Mã nhân viên, ex: AnhPTN)"
              required
              width={800}
              placeholder="Enter your answer"
            />
          <ProFormText
            //   name="cvName"
              label="Team/Dept (Bộ phận/Phòng ban, ex: Manual/Test, Dev/Dev)"
              placeholder="Enter your answer"
              width={800}
              required
            />
            <ProFormText
              label="Position (Chức vụ, vị trí, ex: Tester, Annotator)"
            //   name="salary"
            placeholder="Enter your answer"
            width={800}
            required
            />
           <ProFormRadio.Group
            name="contact"
            layout="vertical"
            label="Current Contract Type (Loại hợp đồng hiện tại)"
            options={typeOfContact}
            required
          />
          <ProFormDatePicker 
          width={800}
          label="Direct Manager (Họ tên quản lý trực tiếp)"
          required
          placeholder="Please input data (M/d/yyyy)"
          />
           <ProFormRadio.Group
            name="management"
            layout="vertical"
            label="Direct Manager (Họ tên quản lý trực tiếp)"
            options={directManagement}
            required
          />
            <ProFormText
            //   name="cvName"
              label="Working assignments - Order of priority (Công việc được giao phó, đánh số theo thứ tự ưu tiên )"
              placeholder="Enter your answer"
              width={800}
              required
            />
              <ProFormText
            //   name="cvName"
              label="Work Result (Kết quả công việc)"
              placeholder="Enter your answer"
              width={800}
              required
            />
              <ProFormText
            //   name="cvName"
              label="Comments, suggestion and commitment to the Company (Ý kiến, đề xuất, nguyện vọng và cam kết với Công ty....liên quan đến tiền lương, cam kết làm việc.....)"
              placeholder="Enter your answer"
              width={800}
              required
            />
          </div>
        </Form.Item>
      </div>
       </div>
      </ProForm>
    </Modal>
  );
};
export default CreateOnBoard;