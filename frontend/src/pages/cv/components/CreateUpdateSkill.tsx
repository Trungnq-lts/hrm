import React, { useEffect, } from 'react';
import { useIntl, FormattedMessage } from 'umi';
import ProForm, { ProFormSelect, ProFormText } from '@ant-design/pro-form';
import { Modal, Form } from 'antd';
import { CvJobs } from '@/consts/cv';

export type FormValueTypeSkill = {} & Partial<API.SkillListItem>;

export type UpdateFormProps = {
    onCancel: () => void;
    onSubmit: (values: FormValueTypeSkill, cb: () => void) => Promise<void>;
    modalVisible: boolean;
    values?: Partial<API.SkillListItem> | undefined;
};

const CreateUpdateSkill: React.FC<UpdateFormProps> = ({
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
            id: 'pages.company.table.createUpdateForm.update',
            defaultMessage: 'Cập nhật phòng ban',
        })
        : intl.formatMessage({
            id: 'pages.company.table.createUpdateForm.create',
            defaultMessage: 'Tạo mới phòng ban',
        });



    return (
        <Modal
            title={titleText}
            visible={modalVisible}
            width="400px"
            onCancel={() => {
                form.resetFields();
                onCancel();
            }}
            okText={intl.formatMessage(okText)}
            onOk={() => {
                form.submit();
            }}>
            <ProForm
                name="customerForm"
                submitter={false}
                autoFocusFirstInput
                form={form}
                onFinish={async (v: Record<string, any>) => {
                    onSubmit(v as FormValueTypeSkill, () => {
                        form.resetFields();
                    });
                }}>
                <ProFormText
                    fieldProps={{}}
                    label={intl.formatMessage({
                        id: 'pages.company.table.code',
                        defaultMessage: 'Mã phòng ban',
                    })}
                    rules={[
                        {
                            required: true,
                            message: (
                                <FormattedMessage
                                    id="pages.customer.createUpdateForm.requiredCode"
                                    defaultMessage="Bạn cần điền trường này"
                                />
                            ),
                        },
                        {
                            max: 50,
                            message: (
                                <FormattedMessage
                                    id="pages.company.createUpdateForm.maxLength"
                                    defaultMessage="Bạn không được nhập quá 50 ký tự!"
                                />
                            ),
                        },
                        {
                            whitespace: true,
                            message: (
                                <FormattedMessage
                                    id="pages.company.createUpdateForm.notEmpty"
                                    defaultMessage="Trường này không được để trống!"
                                />
                            ),
                        },
                    ]}
                    name="code"
                />

                <ProFormText
                    fieldProps={{}}
                    label={intl.formatMessage({
                        id: 'pages.company.table.skill',
                        defaultMessage: 'Mã phòng ban',
                    })}
                    rules={[
                        {
                            required: true,
                            message: (
                                <FormattedMessage
                                    id="pages.customer.createUpdateForm.requiredCode"
                                    defaultMessage="Bạn cần điền trường này"
                                />
                            ),
                        },
                        {
                            max: 50,
                            message: (
                                <FormattedMessage
                                    id="pages.company.createUpdateForm.maxLength"
                                    defaultMessage="Bạn không được nhập quá 50 ký tự!"
                                />
                            ),
                        },
                        {
                            whitespace: true,
                            message: (
                                <FormattedMessage
                                    id="pages.company.createUpdateForm.notEmpty"
                                    defaultMessage="Trường này không được để trống!"
                                />
                            ),
                        },
                    ]}
                    name="name"
                />

                {/* <ProFormText
                    fieldProps={{}}
                    label={intl.formatMessage({
                        id: 'pages.company.table.job',
                        defaultMessage: 'Mã phòng ban',
                    })}
                    rules={[
                        {
                            required: true,
                            message: (
                                <FormattedMessage
                                    id="pages.customer.createUpdateForm.requiredCode"
                                    defaultMessage="Bạn cần điền trường này"
                                />
                            ),
                        },
                        {
                            max: 50,
                            message: (
                                <FormattedMessage
                                    id="pages.company.createUpdateForm.maxLength"
                                    defaultMessage="Bạn không được nhập quá 50 ký tự!"
                                />
                            ),
                        },
                        {
                            whitespace: true,
                            message: (
                                <FormattedMessage
                                    id="pages.company.createUpdateForm.notEmpty"
                                    defaultMessage="Trường này không được để trống!"
                                />
                            ),
                        },
                    ]}
                    name="job"
                /> */}
                <ProFormSelect.SearchSelect
                name="job"
                mode="single"
                debounceTime={500}
                options={CvJobs}
                // fieldProps={{
                //   onChange: (value: any, _) => {
                //     setSelectSkills(fetchSkill(value?.value))
                //   }
                // }}
                label={intl.formatMessage({
                  id: 'pages.cv.createForm.job',
                  defaultMessage: 'Ngành nghề'
                })}
                rules={[
                  {
                    required: true,
                    message: (
                      <FormattedMessage
                        id="pages.request.createForm.requiredProjectLeader"
                        defaultMessage="Bạn cần chọn trường này"
                      />
                    )
                  }
                ]}
              />
            </ProForm>
        </Modal>
    );
};

export default CreateUpdateSkill;
