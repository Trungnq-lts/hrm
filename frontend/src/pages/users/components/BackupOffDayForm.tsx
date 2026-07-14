import React, { useEffect, useState } from 'react';
import { useModel } from 'umi';
import ProForm from '@ant-design/pro-form';
import { Modal, Form, Table, message } from 'antd';
import { FormattedMessage, useIntl } from '@/.umi/plugin-locale/localeExports';
import access from '@/access';
import { TypeBackup } from '@/consts/user';
import { backupAllUserOffDay, backupUserOffDay, getBackupOffDay } from '@/services/lotus/user';
import ProTable, { ProColumns } from '@ant-design/pro-table';
import moment from 'moment';


export type FormValueType = {} & Partial<API.BackupOffDayParam>;

export type BackupFormProps = {
  onCancel: () => void;
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  modalVisible: boolean;
  values?: Partial<API.UserListItem> | undefined;
  typeBackup?: String;
};


const BackupOffDay: React.FC<BackupFormProps> = ({
  modalVisible,
  onSubmit,
  onCancel,
  values,
  typeBackup,
}) => {
  const intl = useIntl();
  const [form] = Form.useForm();
  const { initialState } = useModel('@@initialState');
  const [listBackupOffDay, setListBackupOffDay] = useState([]);
  const checkAccess = access(initialState);
  const [backupData, setBackupData] = useState<API.BackupOffDayParam>({})
  
  useEffect(() => {
    async function fetchDataAPI() {
      const dataBackupOffDay = await getBackupOffDay()
      setListBackupOffDay(dataBackupOffDay?.data);
    }
    fetchDataAPI();
  }, [typeBackup]);

  const handleBackupOffDayUserFromApi = async (id: string, fields: API.BackupOffDayParam) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.updateing', defaultMessage: 'Đang cập nhật...' }));
    try {
      await backupUserOffDay(id, fields);
      hide();
      message.success(intl.formatMessage({ id: 'component.message.updated', defaultMessage: 'Đã cập nhật thành công!' }));
      return true;
    } catch (error) {
      hide();
      message.error(intl.formatMessage({ id: 'component.message.updatedError', defaultMessage: 'Cập nhật bị lỗi. Xin thử lại!' }));
      return false;
    }
  };

  const handleBackupOffDayAllUserFromApi = async (fields: API.BackupOffDayParam) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.updateing', defaultMessage: 'Đang cập nhật...' }));
    try {
      await backupAllUserOffDay(fields);
      hide();
      message.success(intl.formatMessage({ id: 'component.message.updated', defaultMessage: 'Đã cập nhật thành công!' }));
      return true;
    } catch (error) {
      hide();
      message.error(intl.formatMessage({ id: 'component.message.updatedError', defaultMessage: 'Cập nhật bị lỗi. Xin thử lại!' }));
      return false;
    }
  };
  const okText = { id: 'pages.searchTable.updateForm.backup', defaultMessage: 'Backup' };

  const titleText = intl.formatMessage({ id: 'pages.searchTable.createForm.backupTitle', defaultMessage: 'Backup ngày nghỉ' })

  const cols: ProColumns<API.BackupOffDayParam>[] = [
    {
      title: (
        <FormattedMessage id="pages.searchTable.backup.no" defaultMessage="Lần" />
      ),
      dataIndex: 'index',
      valueType: 'index',
    },
    {
      title: (
        <FormattedMessage id="pages.searchTable.backup.startAt" defaultMessage="Bắt đầu" />
      ),
      dataIndex: 'startAt',
      render: (_, value) => (value?.startAt ? moment(value.startAt).format('YYYY-MM-DD HH:mm:ss') : '')
    },
    {
      title: (
        <FormattedMessage id="pages.searchTable.backup.endAt" defaultMessage="Kết thúc" />
      ),
      dataIndex: 'endAt',
      render: (_, value) => (value?.endAt ? moment(value.endAt).format('YYYY-MM-DD HH:mm:ss') : '')
    },
    Table.SELECTION_COLUMN,
  ];

  return (
    <Modal
      title={titleText}
      visible={modalVisible}
      width="800px"
      onCancel={() => {
        form.resetFields();
        onCancel();
      }}
      okText={intl.formatMessage(okText)}
      onOk={() => {
        if (typeBackup === TypeBackup.ONE_USER) {
          handleBackupOffDayUserFromApi(values?.id!, backupData!);
        }
        if (typeBackup === TypeBackup.ALL_USER) {
          handleBackupOffDayAllUserFromApi(backupData!);
        }
        form.submit();
      }}
    >
      <ProForm
        name="backupForm"
        submitter={false}
        autoFocusFirstInput
        form={form}
        onFinish={async (v: Record<string, any>) => {
          onSubmit(v as FormValueType, () => {
            form.resetFields();
          });
        }}
        layout="horizontal"
      >
        <div style={{ width: '100%', overflowY: 'scroll', maxHeight: 500, overflow: 'auto' }}>
          <ProTable<any>
            rowSelection={{
              type: 'radio',
              hideSelectAll: true,
              alwaysShowAlert: false,
              selections: [Table.SELECTION_ALL, Table.SELECTION_INVERT],
              onSelect: (record, selected, selectedRows, nativeEvent) => {
                setBackupData(record)
              },
            }}
            toolBarRender={false}
            tableAlertRender={false}
            debounceTime={300}
            pagination={false}
            rowKey="id"
            form={{
              syncToUrl: (values, type) => {
                if (type === 'get') {
                  return { ...values, created_at: [values.startTime, values.endTime] };
                }
                return values;
              },
            }}
            search={false}
            dataSource={listBackupOffDay}
            columns={cols}
          />
        </div>
      </ProForm>
    </Modal>
  );
};

export default BackupOffDay;
