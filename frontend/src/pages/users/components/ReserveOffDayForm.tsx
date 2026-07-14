import React, { useEffect, useState } from 'react';
import { useModel } from 'umi';
import ProForm, { ProFormDatePicker, ProFormSelect } from '@ant-design/pro-form';
import { Modal, Form, Table, message } from 'antd';
import { FormattedMessage, useIntl } from '@/.umi/plugin-locale/localeExports';
import access from '@/access';
import { TypeReserveOffDay } from '@/consts/user';
import { getBackupOffDay, reserveUserOffDay } from '@/services/lotus/user';
import ProTable, { ProColumns } from '@ant-design/pro-table';
import moment from 'moment';
import styles from '../index.styles.less';


export type FormValueType = {} & Partial<API.ReserveOffDayParam>;

export type ReserveFormProps = {
  onCancel: () => void;
  onSubmit: (values: FormValueType, cb: () => void) => Promise<void>;
  modalVisible: boolean;
  values?: Partial<API.UserListItem> | undefined;
  typeBackup?: String;
  users?: any;
};


const ReserveOffDay: React.FC<ReserveFormProps> = ({
  modalVisible,
  onSubmit,
  onCancel,
  values,
  typeBackup,
  users
}) => {
  const intl = useIntl();
  const [form] = Form.useForm();
  const { initialState } = useModel('@@initialState');
  const [listBackupOffDay, setListBackupOffDay] = useState([]);
  const checkAccess = access(initialState);
  const [backupData, setBackupData] = useState<API.BackupOffDayParam>({})
  const [typeReserveOffDay,setTypeReserveOffDay] = useState<string>('');
  const [listUserReserve,setListUserReserve] = useState<string[]>([]);
  const [expiresDate,setExpiresDate] = useState<any>('');
  useEffect(() => {
    async function fetchDataAPI() {
      const dataBackupOffDay = await getBackupOffDay()
      setListBackupOffDay(dataBackupOffDay?.data);
    }
    fetchDataAPI();
  }, [typeBackup]);

  const fetchUser = () => {
    let rs: any = [];
    for(const user of users){
      rs.push({ label: user?.username || '', value: user?.id || '' });
    }
    return rs;
  };

  const handleReserveOffDayUserFromApi = async (fields: API.ReserveOffDayParam) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.updateing', defaultMessage: 'Đang cập nhật...' }));
    try {
      await reserveUserOffDay(fields);
      hide();
      message.success(intl.formatMessage({ id: 'component.message.updated', defaultMessage: 'Đã cập nhật thành công!' }));
      return true;
    } catch (error) {
      hide();
      message.error(intl.formatMessage({ id: 'component.message.updatedError', defaultMessage: 'Cập nhật bị lỗi. Xin thử lại!' }));
      return false;
    }
  };
  const okText = { id: 'pages.searchTable.updateForm.reserve', defaultMessage: 'Bảo lưu' };

  const titleText = intl.formatMessage({ id: 'pages.searchTable.createForm.reserveTitle', defaultMessage: 'Bảo lưu ngày nghỉ' })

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
        const data = {
          expiresDate,
          typeReserveOffDay,
          backupData,
          listUserReserve
        }
        handleReserveOffDayUserFromApi(data);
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
      >
        <div className={styles.display}>
          {/* field left */}
          <Form.Item style={{ width: '100%' }} name="field-left">
            <div style={{ width: '90%' }}>
              <ProFormSelect
                colon={false}
                name="typeReserveOffDay"
                labelAlign="left"
                label={intl.formatMessage({
                  id: 'pages.request.createForm.reserve.type',
                  defaultMessage: 'Loại phép bảo lưu'
                })}
                options={TypeReserveOffDay}
                fieldProps={{
                  onChange(e) {
                    setTypeReserveOffDay(e)
                  },
                }}
                rules={[
                  {
                    required: true,
                    message: (
                      <FormattedMessage
                        id="pages.request.createForm.requiredTimeLeave"
                        defaultMessage="Bạn cần chọn trường này"
                      />
                    ),
                  },
                ]}
              />
            </div>
          </Form.Item>
          <Form.Item style={{ width: '100%' }} name="field-right">
            <div style={{ width: '90%' }}>
            <ProFormDatePicker
                width={'md'}
                fieldProps={{
                  picker:'month',
                  format: 'YYYY-MM',
                  onChange(value, dateString) {
                    setExpiresDate(dateString)
                  },
                }}
                name="expiresDate"
                label={intl.formatMessage({
                  id: 'pages.request.createForm.reserve.timeLabel',
                  defaultMessage: 'Thời gian hết hạn'
                })}
                rules={[
                  {
                    required: true,
                    message: (
                      <FormattedMessage
                        id="pages.request.createForm.requiredTimeLeave"
                        defaultMessage="Bạn cần chọn trường này"
                      />
                    ),
                  },
                ]}
              />
            </div>
          </Form.Item>
        </div>
        <ProFormSelect.SearchSelect
          fieldProps={{
            onChange: (e: any) => {
              const listUserId = e.map((v:any) => {return v.value })
              setListUserReserve(listUserId)
             },
          }}
          mode="multiple"
          name="listUser"
          label={intl.formatMessage({
            id: 'pages.request.createForm.reserve.selectUserLabel',
            defaultMessage: 'Nhân viên được bảo lưu'
          })}
          debounceTime={500}
          options={fetchUser()}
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

export default ReserveOffDay;
