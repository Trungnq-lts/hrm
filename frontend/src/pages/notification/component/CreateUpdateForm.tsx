import SelectCompany from "@/components/Common/SelectCompany";
import SelectDepartment from "@/components/Common/SelectDepartment";
import SelectMultiplelUser from "@/components/Common/SelectMultiUser";
import { listNotificationType, NotificationStatus, NotificationType } from "@/consts/notification";
import { createNotifications, updateNotification } from "@/services/lotus/notifications";
import { formItemRule } from "@/utils/rules";
import ProForm, { ProFormRadio, ProFormText, ProFormTextArea } from "@ant-design/pro-form";
import { Button, message, Modal } from "antd";
import { memo, useEffect, useMemo, useState } from "react";
import { FormattedMessage, useIntl } from "umi";
interface CreateUpdateModalFormProps {
    isVisible: boolean,
    setIsVisible: React.Dispatch<React.SetStateAction<boolean>>,
    notification?: API.Notifications
    handleCreateUpdateSuccess: () => void,
}
const CreateUpdateForm = ({ isVisible, handleCreateUpdateSuccess, setIsVisible, notification }: CreateUpdateModalFormProps) => {
    const [formCreateUpdate] = ProForm.useForm();
    const [status, setStatus] = useState(NotificationStatus.SAVED);
    const [type, setType] = useState<string>(NotificationType.ALL);
    const intl = useIntl();
    const [loading, setLoading] = useState(false);
    const isDisable = !!notification
    const handleSubmit = (value: API.CreateNotifications) => {
        setLoading(true)
        const handleSuccess = () => {
            formCreateUpdate?.resetFields();
            handleCreateUpdateSuccess();
            setType(NotificationType.ALL);
            setIsVisible(false);
        }
        if (!notification) {
            createNotifications({ ...value, status })
                .then(() => {
                    handleSuccess()
                    message.success(intl.formatMessage({ id: 'component.message.addedSuccessfully', defaultMessage: 'Thêm mới thành công!' }));
                })
                .catch(err => {
                    console.log(err);
                    message.error(
                        intl.formatMessage({
                            id: 'component.message.addedError',
                            defaultMessage: 'Thêm mới bị lỗi. Xin thử lại!'
                        })
                    );
                }).finally(() => setLoading(false))
        }
        else {
            updateNotification(notification?.id || '', { ...value, status })
                .then(() => {
                    handleSuccess();
                    message.success(intl.formatMessage({ id: 'component.message.updateSuccessfully', defaultMessage: 'Cập nhật thành công!' }));
                })
                .catch(err => {
                    console.log(err);
                    message.error(intl.formatMessage({ id: 'component.message.aupdateError', defaultMessage: 'Cập nhật bị lỗi. Xin thử lại!' }));
                }).finally(() => setLoading(false))
        }
    }
    const ModalFooter = () => {
        return (
            <div>
                <Button
                    onClick={() => {
                        setStatus(NotificationStatus.SAVED)
                        formCreateUpdate.submit();
                    }}
                    type="primary">
                    <FormattedMessage id={"pages.notification.form.status.save"} defaultMessage="Lưu" />
                </Button>
                <Button
                    onClick={() => {
                        setStatus(NotificationStatus.SENDED)
                        formCreateUpdate.submit();
                    }}
                    type="primary"
                >
                    <FormattedMessage id={"pages.notification.form.status.saveAndSend"} defaultMessage="Lưu và gửi" />
                </Button>

                <Button
                    onClick={() => {
                        setIsVisible(false);
                        setType(NotificationType.ALL)
                        formCreateUpdate.resetFields()
                    }}
                >
                    <FormattedMessage id={"pages.addrequest.detail.onCancel"} defaultMessage="Hủy" />
                </Button>
            </div>
        )
    }
    const title = useMemo(() => {
        if (!notification) {
            return intl.formatMessage({ id: 'pages.notification.form.title.create', defaultMessage: 'Tạo mới' })
        }
        return intl.formatMessage({ id: 'pages.notification.form.title.update', defaultMessage: 'Cập nhật' })
    }, [notification])

    useEffect(() => {
        setType(notification?.type || NotificationType.ALL)
        let companyId = '';
        let department: any = {};
        let users: { value: string }[] = [];

        if (notification?.type === NotificationType.DEPARTMENT) {
            department = { value: notification.topicName }
        } else if (notification?.type === NotificationType.COMPANY) {
            companyId = notification.topicName || ''
        } else if (notification?.type === NotificationType.CUSTOMIZATION && notification?.topicName) {
            users = (JSON.parse(notification?.topicName || '[]') as string[])?.map(element => ({ value: element }));
        }
        formCreateUpdate.setFieldsValue({ ...notification, companyId, department, users });
    }, [notification])
    return (
        <Modal width={600} centered visible={isVisible} footer={<ModalFooter />} title={title} onCancel={() => setIsVisible(false)} confirmLoading={loading}>
            <ProForm submitter={false} form={formCreateUpdate} onFinish={async (values) => handleSubmit(values)}>
                <ProFormText
                    label={<FormattedMessage id={"pages.notification.table.subject"} defaultMessage={'Chủ đề'} />}
                    name={'subject'}
                    rules={[formItemRule.require(intl), formItemRule.notEmpty(intl), formItemRule.maxLength(intl, 100)]}
                    disabled={isDisable}
                />
                <ProFormTextArea
                    label={<FormattedMessage id={"pages.notification.table.message"} defaultMessage={'Nội dunng'} />}
                    name={'message'}
                    rules={[formItemRule.require(intl), formItemRule.notEmpty(intl)]}
                    disabled={isDisable}
                />
                <ProFormTextArea
                    label={<FormattedMessage id={"pages.notification.form.description"} defaultMessage={'Mô tả'} />}
                    name={'description'}
                    disabled={isDisable}
                />
                <ProFormRadio.Group
                    name={'type'}
                    initialValue={NotificationType.ALL}
                    fieldProps={{
                        onChange: (e) => setType(e.target.value)
                    }}
                    label={<FormattedMessage id={'pages.notification.table.type'} defaultMessage={'type'} />}
                    options={listNotificationType?.map(type => {
                        return {
                            label: <FormattedMessage id={'pages.notification.form.' + type} defaultMessage={''} />,
                            value: type
                        }
                    })}
                    rules={[formItemRule.require(intl)]}
                    disabled={isDisable}
                />
                {type === NotificationType.COMPANY &&
                    <SelectCompany
                        name="companyId"
                        label={<FormattedMessage id={'pages.notification.form.company'} defaultMessage={'Công ty'} />}
                        rules={[formItemRule.require(intl)]}
                        disable={isDisable}
                    />
                }
                {type === NotificationType.DEPARTMENT &&
                    <SelectDepartment
                        name="department"
                        label={<FormattedMessage id={'pages.notification.form.department'} defaultMessage={'Phòng ban'} />}
                        rules={[formItemRule.require(intl)]}
                        disable={isDisable}
                    />
                }
                {type === NotificationType.CUSTOMIZATION &&
                    <SelectMultiplelUser
                        name="users"
                        label={<FormattedMessage id={'pages.notification.form.users'} defaultMessage={'Người nhận'} />}
                        rules={[formItemRule.require(intl)]}
                        disable={isDisable}
                    />
                }
            </ProForm>
        </Modal>
    )
}
export default memo(CreateUpdateForm)