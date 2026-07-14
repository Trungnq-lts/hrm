import { UserContract } from "@/consts/contract";
import { statusContract } from "@/consts/contract.history";
import { getCompany } from "@/services/lotus/company";
import { listContractSelect } from "@/services/lotus/contracts";
import { listDepartment } from "@/services/lotus/departments";
import { formItemRule } from "@/utils/rules";
import ProForm, { ProFormDatePicker, ProFormSelect } from "@ant-design/pro-form";
import { Form, Modal } from "antd";
import { useEffect, useState } from "react";
import { FormattedMessage, useIntl } from "umi";

export type CreateUpdateContractHistoryProps = {
  onCancel: () => void;
  onSubmit: (values: API.ContractHistory, cb: () => void) => Promise<void>;
  modalVisible: boolean;
  userId?: string;
  username?: string;
  data?: API.ContractHistory;
  isLoading?: boolean;
};

const CreateUpdateContractHistory = ({
  modalVisible,
  onCancel,
  onSubmit,
  userId,
  username,
  data,
  isLoading,
}: CreateUpdateContractHistoryProps

) => {
  const [formChangeContractHistory] = Form.useForm();
  const intl = useIntl();
  const [disableHDKXDTH, setDisableHDKXDTH] = useState(true);
  const [companies, setCompanies] = useState<API.Company[]>([]);
  const [departmentOptions, setDepartmentOptions] = useState<API.Department[]>([])
  const [department, setDepartment] = useState<API.DepartmentList>()

  const [listData, setListData] = useState([]);
  const [contractSpecial, setContractSpecial] = useState('');

  useEffect(() => {
    Promise.resolve(listContractSelect()).then((data: any) => {
      if (data && data?.data && data?.data?.length > 0) {
        for (const contract of data.data) {
          if (contract?.code === UserContract.HDKXDTH) {
            setContractSpecial(contract?.id);
          }
        }
      }
      setListData(data?.data.map((d: any) => {
        return { label: d?.name || '', value: d?.id || '', code: d?.code || '' }
      }));
    })

    Promise.all([listDepartment(), getCompany()]).then(data => {
      const [departments, companies] = data;
      setDepartment(departments);
      setCompanies(companies?.data || [])
    })
  }, []);


  useEffect(() => {
    if (data) {
      handleChangeCompany(data?.department?.companyId || '')
      formChangeContractHistory.setFieldsValue({ ...data, userId: userId, username: username, companyId: data?.department?.companyId, departmentId: data?.department?.id })
      setDisableHDKXDTH(data?.contract?.code !== UserContract.HDKXDTH);
    }
  }, [data])

  const titleText = intl.formatMessage({
    id: (data?.id) ? 'pages.contractHistory.table.createUpdateForm.update' : 'pages.contractHistory.table.createUpdateForm.create',
    defaultMessage: (data?.id) ? 'Update Contract History' : 'Create Contract History',
  })

  const handleChangeCompany = (companyId: string) => {
    setDepartmentOptions(department?.data?.filter(department => department.companyId === companyId) || []);
  }

  return (
    <Modal
      visible={modalVisible}
      title={titleText}
      centered
      forceRender
      onCancel={() => {
        onCancel();
        formChangeContractHistory.resetFields();
      }}
      okText={intl.formatMessage({
        id: 'pages.searchTable.updateForm.submit',
        defaultMessage: 'Bạn chắc chắn muốn xóa!',
      })}
      onOk={() => {
        formChangeContractHistory.submit();
      }}
      confirmLoading={isLoading}
    >
      <ProForm
        name="addAllocation"
        layout="horizontal"
        submitter={false}
        autoFocusFirstInput
        form={formChangeContractHistory}
        colon={false}
        labelCol={{ span: 6 }}
        wrapperCol={{ span: 18 }}
        onFinish={async (v: Record<string, any>) => {
          onSubmit(v, () => {
            formChangeContractHistory.resetFields();
          });
        }}
      >
        <ProFormSelect
          mode="single"
          name="contractId"
          fieldProps={{
            onChange: (v) => {
              if (v === contractSpecial) {
                setDisableHDKXDTH(false);
              } else {
                setDisableHDKXDTH(true)
              }
            }
          }}
          label={intl.formatMessage({
            id: 'pages.searchTable.updateForm.user.contract',
            defaultMessage: 'Loại Hợp Đồng',
          })}
          options={listData}
          rules={[formItemRule.require(intl)]}
        />
        <ProFormDatePicker
          width={'lg'}
          name="startAt"
          label={intl.formatMessage({
            id: 'pages.searchTable.updateForm.user.startDate',
            defaultMessage: 'Ngày bắt đầu',
          })}
          rules={[formItemRule.require(intl)]}
        />
        <ProFormDatePicker
          width={'lg'}
          name="endAt"
          label={intl.formatMessage({
            id: 'pages.searchTable.updateForm.user.endDate',
            defaultMessage: 'Ngày kết thúc',
          })}
          rules={[
            {
              required: disableHDKXDTH,
              message: (
                <FormattedMessage
                  id="pages.request.createForm.requiredSelectLeader"
                  defaultMessage="Bạn cần chọn trường này"
                />
              ),
            },
          ]}
        />
        <ProFormSelect
          width={'lg'}
          mode="single"
          name="status"
          label={
            intl.formatMessage({
              id: 'pages.project.createUpdateForm.selectStatusLable',
              defaultMessage: 'Trạng thái',
            })
          }
          options={statusContract}
          rules={[formItemRule.require(intl)]}
        />
        <ProFormSelect
          label={intl.formatMessage({
            id: 'pages.searchTable.updateForm.user.company',
            defaultMessage: 'Công ty',
          })}
          name='companyId'
          fieldProps={{
            onChange: (value) => { handleChangeCompany(value); formChangeContractHistory.setFieldsValue({ departmentId: '' }) }
          }}
          options={companies.map(company => ({ label: company.name, value: company.id }))}
          rules={[formItemRule.require(intl)]}
        />
        <ProFormSelect.SearchSelect
          mode="single"
          name="departmentId"
          label={intl.formatMessage({
            id: 'pages.searchTable.updateForm.user.onusLabel',
            defaultMessage: 'Phòng ban',
          })}
          options={departmentOptions.map(department => ({ label: department.name, value: department.id }))}
          rules={[formItemRule.require(intl)]}
        />
      </ProForm>
    </Modal>
  )
}

export default CreateUpdateContractHistory;
