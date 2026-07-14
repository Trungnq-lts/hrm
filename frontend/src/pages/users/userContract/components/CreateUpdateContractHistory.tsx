import React, { useEffect, useState } from 'react';
import { useIntl, FormattedMessage } from 'umi';
import ProForm, { ProFormDatePicker, ProFormSelect} from '@ant-design/pro-form';
import { Modal, Form } from 'antd';
import { listContractSelect } from '@/services/lotus/contracts';
import { statusContract } from '@/consts/contract.history';

export type FormValueType = {} & Partial<API.ContractHistory>;

export type UpdateFormProps = {
  onCancel: () => void;
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  modalVisible: boolean;
  values?: Partial<API.ContractHistory> | undefined;

};

const CreateUpdateContractHistory: React.FC<UpdateFormProps> = ({
  modalVisible,
  onSubmit,
  onCancel,
  values
}) => {
    const intl = useIntl();
    const [form] = Form.useForm();
    const [contract, setContract] = useState<() => Promise<API.ContractList>>();


  useEffect(()=>{
    setContract(listContractSelect);
  },[])

    useEffect(() => {
      if (values?.id) {
        form.setFieldsValue(values);
      } else {
        form.resetFields();
      }
    }, [form, values]);

    const fetchContract = () => {
        let rs: any = [];
        const promise = Promise.resolve(contract);
        promise.then((data: any) => {
          const res: any = data?.data;
          for (const r of res) {
            rs.push({ label: r?.name || '', value: r?.id || '' });
          }
        })
          .catch((error) => { console.log(error) });
        return rs;
      };

  const okText = values?.id
    ? {
      id: 'pages.searchTable.updateForm.update',
      defaultMessage: 'Cập nhật',
    }
    : {
      id: 'pages.searchTable.updateForm.create',
      defaultMessage: 'Tạo mới',
    };

  const titleText = values?.id
    ? intl.formatMessage({
      id: 'pages.contractHistory.table.createUpdateForm.update',
      defaultMessage: 'Update Contract History',
    })
    : intl.formatMessage({
      id: 'pages.contractHistory.table.createUpdateForm.create',
      defaultMessage: 'Create Contract History',
    });

    return (
        <Modal
            visible={modalVisible}
            title={titleText}
            centered
            forceRender
            onCancel={() => {
                form.resetFields();
                onCancel();
            }}
            okText={intl.formatMessage(okText)}
            onOk={() => {form.submit()}}
        >
            <ProForm
                name="addAllocation"
                layout="horizontal"
                submitter={false}
                autoFocusFirstInput
                form={form}
                colon={false}
                labelAlign="left"
                onFinish={async (v: Record<string, any>) => {
                    onSubmit(v as FormValueType, () => {form.resetFields()});
                }}
            >
                <ProFormDatePicker
                    width={'lg'}
                    name="startAt"
                    label={<span style={{ minWidth: 100 }}>
                        {intl.formatMessage({
                        id: 'pages.searchTable.updateForm.user.startDate',
                        defaultMessage: 'Ngày bắt đầu',})}
                    </span>}
                    rules={[
                        {
                            required: true,
                            message: (
                                <FormattedMessage
                                    id="pages.request.createForm.requiredSelectLeader"
                                    defaultMessage="Bạn cần chọn trường này"
                                />
                            ),
                        },
                    ]}
                />
                <ProFormDatePicker
                    width={'lg'}
                    name="endAt"
                    label={<span style={{ minWidth: 100 }}>
                         {intl.formatMessage({
                        id: 'pages.searchTable.updateForm.user.endDate',
                        defaultMessage: 'Ngày kết thúc',})}
                    </span>}
                    rules={[
                        {
                            required: true,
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
                    mode="single"
                    name="contractId"
                    label={<span style={{ minWidth: 100 }} >
                        {intl.formatMessage({
                        id: 'pages.searchTable.updateForm.user.contract',
                        defaultMessage: 'Loại Hợp Đồng',
                    })}</span>}
                    request={() => {
                        return fetchContract();
                    }}
                    rules={[
                        {
                            required: true,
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
                    label={<span style={{ minWidth: 100 }}>
                        {intl.formatMessage({
                        id: 'pages.searchTable.updateForm.user.status',
                        defaultMessage: 'Trạng thái',})}
                        </span>}
                    options={statusContract}
                    rules={[
                        {
                            required: true,
                            message: (
                                <FormattedMessage
                                    id="pages.request.createForm.requiredSelectLeader"
                                    defaultMessage="Bạn cần chọn trường này"
                                />
                            ),
                        },
                    ]}
                />
            </ProForm>

        </Modal>
    )
};

export default CreateUpdateContractHistory;
