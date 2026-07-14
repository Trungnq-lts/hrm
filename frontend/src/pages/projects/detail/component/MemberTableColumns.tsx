
import { UserProjectStatus } from '@/consts/project';
import { CheckCircleOutlined, DeleteOutlined, EditTwoTone, EyeOutlined, PlusOutlined, StopOutlined } from '@ant-design/icons';
import { Button, Col, Row, Tag, Tooltip } from 'antd';
import { ColumnsType } from 'antd/lib/table';
import Text from 'antd/lib/typography/Text';
import moment from 'moment';
import { FormattedMessage } from 'umi';
import Style from './style.less';
import { getColor } from './helper';
interface Props {
  isCreateUpdateMember: boolean;
  openConfirmDelete?: (id: string) => void;
  handleCheckEffort: (data: API.UserProjectItem) => void;
  handleCreateAllocation: (data: API.UserProjectItem) => void;
  handleUpdateAllocation: (data: API.UserProjectItem, allocation: API.AllocationListItem) => void;
  openConfirmDeleteAllocation: (id: string) => void;
  openConfirmDisable?: (id: string, status: string) => void;
}

export const configColumns = ({
  isCreateUpdateMember,
  openConfirmDelete,
  handleCheckEffort,
  handleCreateAllocation,
  handleUpdateAllocation,
  openConfirmDeleteAllocation,
  openConfirmDisable
}: Props) => {
  const cols: ColumnsType<API.UserProjectItem> = [
    {
      title: <FormattedMessage id={"pages.common.table.no"} defaultMessage='' />,
      render: (_, __, index) => index + 1,
      width: 60,
      align: 'center'
    },
    {
      title: <FormattedMessage id={"pages.project.detail.tab.plan.username"} defaultMessage='' />,
      dataIndex: 'username',
      width: 120
    },
    {
      title: <FormattedMessage id={"pages.project.detail.tab.plan.role"} defaultMessage='' />,
      dataIndex: 'roleInProject',
      render: (_, record) => record?.roleInProject ?? 'OLD PM',
      width: 120
    },
    {
      title: "Allocations",
      render: (_, record) => {
        return <>
          {
            record?.allocations?.map((allocation) => {
              return (
                <Row gutter={{ md: 20 }} key={allocation?.id} className={Style.allocationItem}>
                  <Col style={{ minWidth: 88 }}>
                    <span className={Style.label}>Effort</span>
                    <Text>{allocation?.effort}</Text>
                  </Col>
                  <Col style={{ minWidth: 167 }}>
                    <span className={Style.label}> Start date</span>
                    <Text>{allocation?.startAt && moment(allocation?.startAt as Date).format('DD-MM-YYYY')}</Text>
                  </Col>
                  <Col style={{ minWidth: 167 }}>
                    <span className={Style.label}> End date</span>
                    <Text >{allocation?.endAt && moment(allocation?.endAt as Date).format('DD-MM-YYYY')}</Text>
                  </Col>
                  <Col>
                    <Text style={{ minWidth: 72 }} className={Style.labelNotColon}>{allocation?.billable ? 'Billable' : 'Unbillable'}</Text>
                  </Col>
                  {isCreateUpdateMember && (
                    <Col>
                      <Tooltip title="Edit">
                        <EditTwoTone style={{ fontSize: 18, marginRight: 15 }} onClick={() => handleUpdateAllocation(record, allocation)} />
                      </Tooltip>
                      <Tooltip title="Delete">
                        <DeleteOutlined style={{ fontSize: 18, color: "red" }} onClick={() => openConfirmDeleteAllocation(allocation.id || "")} />
                      </Tooltip>

                    </Col>
                  )}
                </Row>
              )
            })
          }
          {isCreateUpdateMember && <div className={Style.allocationItem}><Button style={{ width: 400, margin: 'auto' }} onClick={() => handleCreateAllocation(record)} type='dashed' icon={<PlusOutlined />}></Button></div>}
        </>
      }

    },
    {
      title: <FormattedMessage id={"pages.project.detail.tab.member.status"} defaultMessage='' />,
      dataIndex: 'status',
      render: (_, record) => {
        return <div style={{ textAlign: 'center' }}>
          <Tag color={getColor(record?.status || '')}><FormattedMessage id={"pages.project.detail.tab.member.status." + record?.status} defaultMessage='' /></Tag>
        </div>
      }
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.project.actionLabel"
          defaultMessage="Hành động"
        />
      ),
      dataIndex: 'option',
      render: (_, record) => {

        return isCreateUpdateMember && <div style={{ display: "flex", justifyContent: 'center', pointerEvents: 'all', alignItems: 'center' }}>
          <Tooltip title="Check effort">
            <EyeOutlined style={{ fontSize: '25px', marginRight: 10 }} onClick={() => handleCheckEffort(record)} />
          </Tooltip>
          {record?.status === UserProjectStatus.ACTIVE ?
            <Tooltip title="inactive">
              <StopOutlined onClick={() => openConfirmDisable && openConfirmDisable(record?.id, UserProjectStatus.INACTIVE)} style={{ fontSize: '20px', marginRight: 10 }} />
            </Tooltip> :
            <></>

          }
          {record?.isEnable && record?.status === UserProjectStatus.INACTIVE ?
            <Tooltip title="active">
              <CheckCircleOutlined onClick={() => openConfirmDisable && openConfirmDisable(record?.id, UserProjectStatus.ACTIVE)} style={{ fontSize: '20px', marginRight: 10 }} />
            </Tooltip> :
            <></>

          }
          {record?.allocations?.length == 0 &&
            <Tooltip title="Remove member">
              <DeleteOutlined
                style={{ color: '#f5222d', fontSize: '25px' }}
                onClick={() => {
                  openConfirmDelete && openConfirmDelete(record?.id)
                }}
              />
            </Tooltip>
          }

        </div>
      }
    }
  ];

  return cols;
};
