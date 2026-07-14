import React from 'react';
import type { ProColumns } from '@ant-design/pro-table';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { FormattedMessage } from 'umi';
import moment from 'moment';

export const configColumns = (pa: {
  onDelete: (e: API.HolidayListItem) => void;
  onUpdate: (e: API.HolidayListItem) => void;
  checkAccess: ACCESS.Check;
}): ProColumns<API.HolidayListItem>[] => {
  const cols: ProColumns<API.HolidayListItem>[] = [
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.holiday.startLabel"
          defaultMessage="startAt"
        />
      ),
      dataIndex: 'startAt',
      valueType: 'dateMonth',
      search: false,
      render: (_, value) => { return moment(value?.startAt?.toString()).format('DD-MM-YYYY') }
    },
    {
      hideInTable: true,
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.holiday.monthLabel"
          defaultMessage="Month"
        />
      ),
      dataIndex: 'startAt',
      valueType: 'dateMonth',
      render: (_, value) => { return moment(value?.startAt?.toString()).format('DD-MM-YYYY') }
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.holiday.endAtLabel"
          defaultMessage="endAt"
        />
      ),
      dataIndex: 'endAt',
      valueType: 'date',
      search: false,
      render: (_, value) => { return moment(value?.endAt?.toString()).format('DD-MM-YYYY') }
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.holiday.typeLabel"
          defaultMessage="type"
        />
      ),
      dataIndex: 'type',
      valueType: 'select',
      valueEnum: {
        HOLIDAY: {
          text: 'HOLIDAY',
          status: 'HOLIDAY',
        },
        COMPENSATORY_HOLIDAY: {
          text: 'COMPENSATORY HOLIDAY',
          status: 'COMPENSATORY_HOLIDAY',
        }
      },
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.holiday.descriptionLabel"
          defaultMessage="description"
        />
      ),
      dataIndex: 'description',
      search: false
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.holiday.actionLabel"
          defaultMessage="Hành động"
        />
      ),
      dataIndex: 'option',
      valueType: 'option',
      render: (_, record: API.HolidayListItem) => [
        <React.Fragment key="update">
          {pa.checkAccess.holidaySetting && (
            <>
              <div title={'Edit'}>
                <EditOutlined
                  style={{ color: '#52c41a', fontSize: '25px' }}
                  onClick={() => {
                    pa.onUpdate(record);
                  }}
                />
              </div>

              <div title={'Delete'}>
                <DeleteOutlined
                  style={{ color: '#f5222d', fontSize: '25px' }}
                  onClick={() => {
                    pa.onDelete(record);
                  }}
                />
              </div>
            </>
          )}
        </React.Fragment>,
      ],
    },
  ];

  return cols;
};
