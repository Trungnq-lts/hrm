import { ONBOARD_STATUS } from "@/consts/onboard";
import { CheckOutlined, EditOutlined, InfoCircleOutlined } from "@ant-design/icons";
import { ProColumns } from "@ant-design/pro-table";
import { Tag } from "antd";
import moment from "moment";
import React from "react";
import { FormattedMessage, Link } from "umi";

export const configColumns = (pa: {
  onCreate: (e: API.OnBoardListItem) => void;
  onUpdate: (e:API.OnBoardListItem) => void;
   checkAccess: ACCESS.Check;
}): ProColumns<API.OnBoardListItem>[] => {
  const cols: ProColumns<API.OnBoardListItem>[] = [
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
      render:(_,record) => {return record?.cv?.name}
    },
    {
      title: (
        <FormattedMessage
          id="pages.cv.table.email"
          defaultMessage="Email"
        />
      ),
      dataIndex: 'email',
      render:(_,record) => {
       return record?.cv?.email
      }
    },
    {
      title: (
        <FormattedMessage
          id="pages.cv.table.phoneNumber"
          defaultMessage="Số điện thoại"
        />
      ),
      dataIndex: 'phone',
      render:(_,record) => {return record?.cv?.phone}
    },
    {
      title: (
        <FormattedMessage
          id="pages.onBoard.period"
          defaultMessage="Thời gian thử việc"
        />
      ),
      dataIndex: 'probationary',
      render:(_,record) => {
        return record?.probationary + ' tháng'
      }
    },
    {
      title: (
        <FormattedMessage
          id="pages.onBoard.columns.startDay"
          defaultMessage="Ngày bắt đầu"
        />  
      ),
      dataIndex: 'startAt',
      hideInSearch: true,
      render:(_,record)=>{
        return moment(record?.startAt).format("D/M/YYYY")
      }
    },
    {
        title: (
          <FormattedMessage
            id="pages.onBoard.columns.endDay"
            defaultMessage="Ngày kết thúc"
          />
        ),
        dataIndex: 'endAt',
        hideInSearch: true,
        render:(_,record)=>{
          return moment(record?.endAt).format("D/M/YYYY")
        }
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
        if (record.status === ONBOARD_STATUS.ONB)
          return <Tag color={'blue'} style={{ width: "80px", height: "25px", textAlign: "center", }}>{record.status}</Tag>
        if (record.status === ONBOARD_STATUS.NVCT)
          return <Tag color={'success'} style={{ width: "80px", height: "25px", textAlign: "center", }}>{record.status}</Tag>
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
                <InfoCircleOutlined
                  title="Update"
                  style={{ color: '#1890ff', fontSize: '25px' }}
                  onClick={() => {
                    pa.onUpdate(record);
                  }}
                />
            </div>
            <div title="Info" style={{ margin: "0px 15px 0px 0px" }}>
                <EditOutlined
                  title="Form"
                  style={{ color: '#52c41a', fontSize: '25px' }}
                  onClick={() => {
                    pa.onCreate(record);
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