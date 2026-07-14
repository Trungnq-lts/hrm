import React, { useEffect, useState } from 'react';
import { useIntl } from 'umi';
import ProForm, { ProFormSelect, ProFormText } from '@ant-design/pro-form';
import { Modal, Form } from 'antd';
import { getCompany } from '@/services/lotus/company';
import { formItemRule } from '@/utils/rules';
import { listDepartment } from '@/services/lotus/departments';

export type FormValueType = {} & Partial<API.TeamItem>;

export type UpdateFormProps = {
  onCancel: () => void;
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  modalVisible: boolean;
  values?: Partial<API.TeamItem> | undefined;
};

const CreateUpdateTeam: React.FC<UpdateFormProps> = ({
  modalVisible,
  onSubmit,
  onCancel,
  values
}) => {
  const intl = useIntl();
  const [form] = Form.useForm();

  useEffect(() => {
    if (values?.id) {
      form.setFieldsValue(values);
    } else {
      form.resetFields();
    }
  }, [form, values]);

  const titleText = intl.formatMessage({
    id: values?.id ? 'pages.team.table.updateTeam' : 'pages.team.table.createTeam',
    defaultMessage: values?.id ? 'Cập nhật bộ phận' : 'Tạo bộ phận',
  })

  const [listData, setListData] = useState([]);
  const [departments, setdepartments] = useState([]);
  const [company, setcompany] = useState(null);

  useEffect(() => {
    Promise.resolve(getCompany()).then((data: any) => {
      setListData(data?.data.map((d: any) => {
        return { label: d?.name || '', value: d?.id || '' }
      }));
    })
  }, []);

  useEffect(() => {
    Promise.resolve(listDepartment()).then((data: any) => {
      let departments = data?.data
      if (company !== null) departments = departments.filter((department: API.Department) => department.companyId === company)
      setdepartments(departments.map((d: API.Department) => {
        return { label: d?.code || '', value: d?.id || '' }
      }));
    })
  }, [company]);

  return (
    <Modal
      title={titleText}
      visible={modalVisible}
      width={400}
      onCancel={() => {
        form.resetFields();
        onCancel();
      }}
      onOk={() => {
        form.submit();
      }}>
      <ProForm
        submitter={false}
        form={form}
        onFinish={async (v: Record<string, any>) => {
          onSubmit(v as FormValueType, () => {
            form.resetFields();
          });
        }}>
        <ProFormSelect
          mode='single'
          name='companyId'
          disabled={values && true}
          label={intl.formatMessage({
            id: 'pages.searchTable.updateForm.user.company',
            defaultMessage: 'Công ty',
          })}
          options={listData}
          rules={[
            {
              required: true,
              message: `${formItemRule.require}`,
            },
          ]}
          fieldProps={{
            onChange: (e: any) => {
              if (e != undefined) setcompany(e)
            },
          }}
          required={true}
        >
        </ProFormSelect>
        <ProFormSelect
          name='departmentId'
          mode='single'
          disabled={values && true}
          label={intl.formatMessage({
            id: 'pages.department',
            defaultMessage: 'Phòng ban',
          })}
          options={departments}
          rules={[
            formItemRule.require(intl),
          ]}
        >
        </ProFormSelect>
        <ProFormText
          name="name"
          label={intl.formatMessage({
            id: 'pages.department.table.nameTeam',
            defaultMessage: 'Tên bộ phận',
          })}
          rules={[
            formItemRule.require(intl),
          ]}
        />
        <ProFormText
          name="title"
          fieldProps={{}}
          label={intl.formatMessage({
            id: 'pages.department.table.position',
            defaultMessage: 'Chức danh',
          })}
          rules={[
            formItemRule.require(intl),
          ]}
        />
      </ProForm>
    </Modal>
  );
};

export default CreateUpdateTeam