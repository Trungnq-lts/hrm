import React, { useState } from 'react';
import { useRequest } from 'umi';
import type { ResponseError } from 'umi-request';
import { message } from 'antd';
import ProForm, { ProFormText } from '@ant-design/pro-form';
import { FormattedMessage, useIntl } from 'umi';
import { queryCheckBackupPassword, updatePasswordBackupMe } from '@/services/lotus/user';
import styles from './BaseView.less';

const PasswordBackupView: React.FC = () => {
  const intl = useIntl();

  const [loading, setLoading] = useState<boolean>(false);

  const handleUpdate = async (fields: Partial<API.UserUpdatePasswordForm>) => {
    setLoading(true);
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.updateing',
        defaultMessage: 'Đang cập nhật....',
      }),
    );
    try {
      await updatePasswordBackupMe(fields);
      setLoading(false);
      hide();

      message.success(
        intl.formatMessage({
          id: 'component.message.updated',
          defaultMessage: 'Đã cập nhật thành công.',
        }),
      );
      return true;
    } catch (e) {
      hide();
      setLoading(false);
      const error = e as ResponseError<API.ResError>;
      const status = error?.response?.status || 500;
      if (status === 400) {
        const dataError = error?.data || { msg: 'Cập nhật bị lỗi. Xin thử lại!' };
        message.error(
          intl.formatMessage({
            id: `error.${dataError.msg}`,
            defaultMessage: dataError.msg,
          }),
        );
        return false;
      }
      message.error(
        intl.formatMessage({
          id: 'component.message.updatedError',
          defaultMessage: 'Cập nhật bị lỗi. Xin thử lại!',
        }),
      );
      return false;
    }
  };

  const handleFinish = async (v: Record<string, any>) => {
    handleUpdate(v);
  };

  return (
    <div className={styles.baseView}>
      <div className={styles.left}>
        <ProForm
          layout="vertical"
          onFinish={handleFinish}
          submitter={{
            searchConfig: {
              resetText: 'reset',
              submitText: intl.formatMessage({
                id: 'pages.searchTable.updateForm.update',
                defaultMessage: 'Cập nhật',
              }),
            },
            resetButtonProps: {
              style: {
                display: 'none',
              },
            },
            submitButtonProps: {
              disabled: loading,
            },
          }}
          hideRequiredMark
        >
          <ProFormText.Password
            width="md"
            name="oldPassword"
            rules={[
              {
                required: true,
                message: (
                  <FormattedMessage
                    id="pages.searchTable.updateForm.user.requiredPassword"
                    defaultMessage="Bạn cần nhập vào mật khẩu"
                  />
                ),
              },
            ]}
            label={intl.formatMessage({
              id: 'pages.searchTable.updateForm.user.passwordOfYouLabel',
              defaultMessage: 'Mật khẩu của bạn',
            })}
          />
          <ProFormText.Password
            width="md"
            name="newPassword"
            rules={[
              {
                required: true,
                message: (
                  <FormattedMessage
                    id="pages.searchTable.updateForm.user.requiredPassword"
                    defaultMessage="Bạn cần nhập vào password"
                  />
                ),
              },
              {
                min: 8,
                message: (
                  <FormattedMessage
                    id="pages.searchTable.updateForm.user.minPassword"
                    defaultMessage="Bạn cần nhập vào ít nhất 8 ký tự"
                  />
                ),
              },
            ]}
            label={intl.formatMessage({
              id: 'pages.searchTable.updateForm.user.newPasswordLabel',
              defaultMessage: 'Mật khẩu mới',
            })}
            hasFeedback
          />
          <ProFormText.Password
            width="md"
            name="conFirmNewPassword"
            dependencies={['newPassword']}
            hasFeedback
            rules={[
              {
                required: true,
                message: (
                  <FormattedMessage
                    id="pages.searchTable.updateForm.user.requiredPassword"
                    defaultMessage="Bạn cần nhập vào mật khẩu"
                  />
                ),
              },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(
                    new Error(
                      intl.formatMessage({
                        id: 'pages.searchTable.updateForm.user.confirmPassword',
                        defaultMessage: 'Hai mật khẩu bạn đã nhập không khớp!',
                      }),
                    ),
                  );
                },
              }),
            ]}
            label={intl.formatMessage({
              id: 'pages.searchTable.updateForm.user.newPasswordLabel',
              defaultMessage: 'Mật khẩu mới',
            })}
          />
        </ProForm>
      </div>
    </div>
  );
};

export default PasswordBackupView;
