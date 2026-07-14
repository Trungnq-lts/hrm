import { CheckOutlined, EditOutlined, InfoCircleOutlined, MailOutlined } from "@ant-design/icons";
import { OfferStatuses } from "@/consts/offer";
import { ProColumns } from "@ant-design/pro-table";
import React from "react";
import { FormattedMessage, Link } from "umi";
import { Tag } from "antd";
import { ROUTES } from '@/consts/route';

export const configColumns = (pa: {
  onUpdate: (e: API.OfferListItem) => void;
  onSendMail:(e:API.OfferListItem) => void;
  onApprove: (e: API.OfferListItem, status: string) => void;
}): ProColumns<API.OfferListItem>[] => {

  const cols: ProColumns<API.OfferListItem>[] = [
    {
      title: (
        <FormattedMessage
          id="pages.cv.createForm.name"
          defaultMessage="Tên ứng viên"
        />
      ),
      dataIndex: 'name',
      hideInTable: true,
    },
    {
      title: (
        <FormattedMessage
          id="pages.cv.detail.code"
          defaultMessage="Code"
        />
      ),
      dataIndex: 'code',
      hideInTable: true
    },
    {
      title: (
        <FormattedMessage
          id="pages.cv.table.name"
          defaultMessage="Tên"
        />
      ),
      dataIndex: 'name',
      hideInSearch: true,
      render: (_, record) => { return <>{record?.cv?.name}</> }
    },
    {
      title: (
        <FormattedMessage
          id="pages.cv.table.email"
          defaultMessage="Email"
        />
      ),
      dataIndex: 'email',
      render: (_, record) => { return <>{record?.cv?.email}</> }
    },
    {
      title: (
        <FormattedMessage
          id="pages.cv.table.phoneNumber"
          defaultMessage="Số điện thoại"
        />
      ),
      dataIndex: 'phone',
      render: (_, record) => { return <>{record?.cv?.phone}</> }
    },
    {
      title: (
        <FormattedMessage
          id="pages.cv.detail.Evaluate"
          defaultMessage="Đánh giá"
        />
      ),
      dataIndex: 'evaluate',
      hideInSearch: true
    },
    {
      title: (
        <FormattedMessage
          id="pages.cv.table.status"
          defaultMessage="Trạng thái"
        />
      ),
      dataIndex: 'status',
      hideInSearch: true,
      render:(_,record) => {
        if (record.status === OfferStatuses.PENDING)
          return <Tag color={'processing'} style={{ width: "80px", height: "25px", textAlign: "center", }}>{record.status}</Tag>
        if (record.status === OfferStatuses.OFFERED)
          return <Tag color={'success'} style={{ width: "80px", height: "25px", textAlign: "center", }}>{record.status}</Tag>
        if (record.status === OfferStatuses.OFFERING)
          return <Tag color={'orange'} style={{ width: "80px", height: "25px", textAlign: "center", }}>{record.status}</Tag>
        if (record.status === OfferStatuses.REJECT)
          return <Tag color={'error'} style={{ width: "80px", height: "25px", textAlign: "center", }}>{record.status}</Tag>
        return;
      }
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.customer.actionLabel"
          defaultMessage="Hành động"
        />
      ),
      dataIndex: 'option',
      hideInSearch: true,
      render: (_, record) => [
        <React.Fragment>
          <div style={{ display: "flex" }}>
            <div style={{ margin: "0px 15px 0px 0px" }}>
              <Link to={`${ROUTES.RECRUITMENT_OFFER}${record?.id}`}>
                <InfoCircleOutlined
                  style={{ color: '#1890ff', fontSize: '25px' }}
                />
              </Link>
            </div>
            <div title="Info" style={{ margin: "0px 15px 0px 0px" }}>
              <EditOutlined
                style={{ color: '#52c41a', fontSize: '25px' }}
                onClick={() => {
                  pa.onUpdate(record);
                }}
              />
            </div>
            <div title="Info" style={{ margin: "0px 15px 0px 0px" }}>
              <CheckOutlined
                style={{ color: '#52c41a', fontSize: '25px' }}
                onClick={() => {
                  pa.onApprove(record, OfferStatuses.OFFERED);
                }}
              />
            </div>
            <div>
            <MailOutlined
             style={{ color: '#e91c1c', fontSize: '25px' }}
             onClick={() => {
              pa.onSendMail(record)
             }}
            />
            </div>
          </div>
        </React.Fragment>
      ]
    },
  ]

  return cols;
}