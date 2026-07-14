import { FNS_FORMAT } from '@/consts/report';
import { getListDepartment } from '@/services/lotus/departments';
import { updateMe } from '@/services/lotus/user';
import ProForm, { ProFormText } from '@ant-design/pro-form';
import { Button, message, Modal, Row, Skeleton } from 'antd';
import { format } from 'date-fns';
import React, { useEffect, useState } from 'react';
import { FormattedMessage, useIntl, useModel } from 'umi';
import AvatarView from './avatarEditor/AvatarView';
import styles from './BaseView.less';
import { convertDataUpdateMe } from './helper';

const BaseView: React.FC = () => {
  const intl = useIntl();
  const { initialState, refresh } = useModel('@@initialState');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [department, setDepartment] = useState<API.Department>();
  const showModal = () => {
    setIsModalOpen(true);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  if (!initialState) {
    return <Skeleton active />;
  }

  const { currentUser } = initialState;

  if (!currentUser || !currentUser.username) {
    return <Skeleton active />;
  }

  const handleUpdate = async (fields: Partial<API.UserListItem>) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.updateing',
        defaultMessage: 'Đang cập nhật....',
      }),
    );
    try {
      await updateMe(convertDataUpdateMe(fields));
      if (initialState && initialState?.fetchUserInfo) {
        initialState?.fetchUserInfo();
      }
      hide();
      refresh();
      message.success(
        intl.formatMessage({
          id: 'component.message.updated',
          defaultMessage: 'Đã cập nhật thành công.',
        }),
      );
      return true;
    } catch (error) {
      hide();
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

  useEffect(() => {
    getListDepartment().then(departmentData => {
      const currentDepartment = departmentData?.data?.find((department: any) => department?.id === currentUser?.departmentId);
      setDepartment(currentDepartment)
    })
  }, [])

  const Item = ({ label, value }: { label: string; value?: string }) => {
    return (
      <Row>
        <div style={{ fontWeight: 'bold' }}>{label}:</div>
        <div style={{ marginLeft: 10 }}> {value || '-'}</div>
      </Row>
    )
  }

  return (
    <>
      <div className={styles.baseView}>
        <div className={styles.left}>
          <AvatarView />
        </div>
        <div>
          <h2 style={{ fontSize: '35px', fontWeight: 'bold', marginBottom: '0px' }}>
            {currentUser.fullname}
          </h2>
          <h2>{currentUser.position}</h2>
        </div>
      </div>
      <div>
        <div style={{ marginTop: '20px' }}>
          <Item label={intl.formatMessage({ id: 'pages.user.details.user.email', defaultMessage: 'email' })} value={currentUser?.email} />
          <Item label={intl.formatMessage({ id: 'pages.user.details.user.phone', defaultMessage: 'SDT' })} value={currentUser?.phone} />
          <Item label={intl.formatMessage({ id: 'pages.user.details.user.address', defaultMessage: 'Địa chỉ' })} value={currentUser?.address} />
          <Item
            label={intl.formatMessage({ id: 'pages.user.details.user.birthday', defaultMessage: 'Ngày sinh' })}
            value={currentUser?.birthday ? format(new Date(currentUser?.birthday), FNS_FORMAT) : '-'}
          />
          <Item label={intl.formatMessage({ id: 'pages.user.details.user.gender', defaultMessage: 'Giới tính' })} value={currentUser?.gender} />
          <Item label={intl.formatMessage({ id: 'pages.user.details.user.company', defaultMessage: 'Công ty' })} value={department?.company?.code} />
          <Item label={intl.formatMessage({ id: 'pages.user.details.user.department', defaultMessage: 'Phòng ban' })} value={department?.code} />
          <Item label={intl.formatMessage({ id: 'pages.user.details.user.team', defaultMessage: 'Bộ phận' })} value={currentUser?.team} />
          <Item label={intl.formatMessage({ id: 'pages.user.details.user.manager', defaultMessage: 'Người quản lý' })} value={currentUser?.manager} />
          <Item label={intl.formatMessage({ id: 'pages.user.details.user.standard', defaultMessage: 'Trình độ' })} value={currentUser?.standard} />
        </div>
        <div style={{ marginTop: 20 }}>
          <Button type="primary" onClick={showModal}>
            <FormattedMessage id={'pages.acount.form.update'} />
          </Button>
          <Modal
            title={<FormattedMessage id={'pages.acount.form.update'} />}
            footer=""
            visible={isModalOpen}
            onCancel={handleCancel}
          >
            <ProForm
              layout="vertical"
              onFinish={handleFinish}
              submitter={{
                onSubmit: () => {
                  setIsModalOpen(false)
                },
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
              }}
              initialValues={{
                ...currentUser,
              }}
              hideRequiredMark>
              <ProFormText
                label={intl.formatMessage({
                  id: 'pages.searchTable.updateForm.user.addressLabel',
                  defaultMessage: 'Địa chỉ',
                })}
                name="address"
              />
              <ProFormText
                label={intl.formatMessage({
                  id: 'pages.searchTable.updateForm.user.phoneLabel',
                  defaultMessage: 'SĐT',
                })}
                name="phone"
              />
            </ProForm>
          </Modal>
        </div>
      </div>
    </>
  );
};

export default BaseView;
