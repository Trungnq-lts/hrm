import React from 'react';
import type { ProColumns } from '@ant-design/pro-table';
import { EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { FormattedMessage } from 'umi';

export const configColumns = (pa: {
  onDelete: (e: API.CustomerListItem) => void;
  onUpdate: (e: API.CustomerListItem) => void;
  checkAccess: ACCESS.Check;
  markets: API.MarketListItem[];
}): ProColumns<API.CustomerListItem>[] => {

  const cols: ProColumns<API.CustomerListItem>[] = [
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.customer.nameLabel"
          defaultMessage="Tên khách hàng"
        />
      ),
      dataIndex: 'name',
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.customer.companyLabel"
          defaultMessage="Công ty"
        />
      ),
      dataIndex: 'company',
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.customer.codeLabel"
          defaultMessage="Code"
        />
      ),
      dataIndex: 'code',
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.customer.market"
          defaultMessage="Thị trường"
        />
      ),
      dataIndex: 'marketId',
      valueType: 'select',
      render: (_, record) => {
        return record.market?.code
      },
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.quantityProject"
          defaultMessage="Số lượng dự án"
        />
      ),
      dataIndex: 'quantityProject',
      hideInSearch: true,
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.estimationEffort"
          defaultMessage="Estimation Effort"
        />
      ),
      dataIndex: 'sumEstimationEffort',
      hideInSearch: true,
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.billableEffort"
          defaultMessage="Billable Effort"
        />
      ),
      dataIndex: 'sumBillableEffort',
      hideInSearch: true
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.customer.actionLabel"
          defaultMessage="Hành động"
        />
      ),
      dataIndex: 'option',
      valueType: 'option',
      render: (_, record: API.CustomerListItem) => [
        <React.Fragment key="update">
          {pa.checkAccess.createUpdateCustomer && (
            <>
              {pa.checkAccess.createUpdateCustomer && (
                <div title={'Edit'}>
                  <EditOutlined
                    style={{ color: '#52c41a', fontSize: '25px' }}
                    onClick={() => {
                      pa.onUpdate(record);
                    }}
                  />
                </div>
              )}
              {pa.checkAccess.deleteCustomer && (
                <div title={'Delete'}>
                  <DeleteOutlined
                    style={{ color: '#f5222d', fontSize: '25px' }}
                    onClick={() => {
                      pa.onDelete(record);
                    }}
                  />
                </div>
              )}
            </>
          )}
        </React.Fragment>,
      ],
    },
  ];

  return cols;
};
