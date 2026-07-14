import { Col, Row, message, Image, Modal, Form } from "antd"
import Button from "antd/es/button"
import { FormattedMessage, history, useIntl, useModel } from 'umi';
import { PlusOutlined } from "@ant-design/icons";
import { PageContainer } from "@ant-design/pro-layout";
import CreateUpdateRequest from "./components/CreateUpdateRequest";
import { useEffect, useState } from "react";
import { ROUTES } from "@/consts/route";
import { addRequestTicket, updateRequestTicket } from "@/services/lotus/ticket-request";
import { convertDataCreate, convertDataUpdate } from "./helper";
import type { ResponseError } from 'umi-request';
import { getMyTicket, listTicketAvaiable } from "@/services/lotus/ticket";
import styles from './myTicket.less';
import { TypeRequestTicket, requestTicketStatus } from "@/consts/ticket-request";
import { ProFormTextArea } from "@ant-design/pro-form";
import { findContract } from "@/services/lotus/contracts";
import { UserContract } from "@/consts/contract";

export type FormValueType = {} & Partial<API.RequestTicketListItem>;

const MyTicket: React.FC = () => {
  const { initialState } = useModel('@@initialState');
  const intl = useIntl();
  const [form] = Form.useForm();

  const [createUpdateModalVisible, handleCreateUpdateModalVisible] = useState<boolean>(false);
  const [returnModal, handleReturnModal] = useState<boolean>(false);
  const [listEmptyTicket, setListEmptyTicket] = useState<API.TicketListItem[]>([]);
  const [myTicket, setMyTicket] = useState<API.RequestTicketListItem | undefined>(undefined);
  const [userContract, setUserContract] = useState<API.Contract>()
  const data = [
    {
      color: styles.pendingColor,
      status: requestTicketStatus.PENDING,
    },
    {
      color: styles.approveColor,
      status: requestTicketStatus.APPROVED,
    },
    {
      color: styles.rejectColor,
      status: requestTicketStatus.REJECTED,
    },
  ];
  useEffect(() => {
    Promise.all([listTicketAvaiable(), getMyTicket(), findContract(initialState?.currentUser?.contractId)])
      .then(data => {
        const [dataEmptyTicket, dataMyTicket, contract] = data;
        setListEmptyTicket(dataEmptyTicket?.data || [])
        setMyTicket(dataMyTicket || undefined)
        setUserContract(contract)
      })
      .catch(err => console.log(err))
  }, [returnModal, createUpdateModalVisible]);
  useEffect(() => {
    Promise.all([ findContract(initialState?.currentUser?.contractId)])
      .then(data => {
        const [contract] = data;
        setUserContract(contract)
      })
      .catch(err => console.log(err))
  }, []);
  

  const handleAdd = async (fields: FormValueType, id?: string) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.creating', defaultMessage: 'Đang tạo....', }));
    try {
      await addRequestTicket(convertDataCreate(fields, id));
      hide();
      message.success(intl.formatMessage({ id: 'component.message.addedSuccessfully', defaultMessage: 'Thêm mới thành công!' }));
      return true;
    } catch (error) {
      hide();
      const e = error as ResponseError<API.ResError>;
      const { data } = e;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg, }));
      return false;
    }
  };

  const handleUpdate = async (fields: FormValueType, id?: String) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.updateing', defaultMessage: 'Đang cập nhật....' }));
    try {
      await updateRequestTicket(convertDataUpdate(fields), id);
      hide();
      message.success(intl.formatMessage({ id: 'component.message.updated', defaultMessage: 'Cập nhật thành công!' }));
      return true;
    } catch (error) {
      hide();
      const e = error as ResponseError<API.ResError>;
      const { data } = e;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg }));
      return false;
    }
  };

  const handleReturnTicket = async (fields: FormValueType, id?: String) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.updateing', defaultMessage: 'Đang cập nhật....' }));
    try {
      await addRequestTicket({ ...fields, type: TypeRequestTicket.RETURN }, id);
      hide();
      message.success(intl.formatMessage({ id: 'component.message.updated', defaultMessage: 'Cập nhật thành công!' }));
      return true;
    } catch (error) {
      hide();
      const e = error as ResponseError<API.ResError>;
      const { data } = e;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg }));
      return false;
    }
  };
  return (
    <>
      {(
        userContract?.code === UserContract.HDCT_1_NAM ||
        userContract?.code === UserContract.HDCT_2_NAM ||
        userContract?.code === UserContract.HDKXDTH ||
        userContract?.code === UserContract.HDCT_6_THANG ||
        userContract?.code === UserContract.HD_KHOAN
      ) ?
        <PageContainer>
          {myTicket
            ? (<>
              <PageContainer style={{ fontSize: '16px' }} title={false}>
                <Row style={{ marginBottom: '10px' }}>
                  <Col span={12} style={{ fontWeight: 600 }}>
                    <FormattedMessage
                      id="pages.ticket.management.table.vehicle"
                      defaultMessage="Hãng xe"
                    />
                  </Col>
                  <Col span={12}>
                    {myTicket.vehicle}
                  </Col>
                </Row>
                <Row style={{ marginBottom: '10px' }}>
                  <Col span={12} style={{ fontWeight: 600 }}>
                    <FormattedMessage
                      id="pages.ticket.management.table.model"
                      defaultMessage="Loại xe"
                    />
                  </Col>
                  <Col span={12}>
                    {myTicket.model}
                  </Col>
                </Row>
                <Row style={{ marginBottom: '10px' }}>
                  <Col span={12} style={{ fontWeight: 600 }}>
                    <FormattedMessage
                      id="pages.ticket.management.table.color"
                      defaultMessage="Màu sắc"
                    />
                  </Col>
                  <Col span={12}>
                    {myTicket.color}
                  </Col>
                </Row>
                <Row style={{ marginBottom: '10px' }}>
                  <Col span={12} style={{ fontWeight: 600 }}>
                    <FormattedMessage
                      id="pages.ticket.management.table.licensePlates"
                      defaultMessage="Biển số xe"
                    />
                  </Col>
                  <Col span={12}>
                    {myTicket.licensePlates}
                  </Col>
                </Row>
                <Row style={{ marginBottom: '10px' }}>
                  <Col span={12} style={{ fontWeight: 600 }}>
                    <FormattedMessage
                      id="pages.ticket.me.vehicleRegistration"
                      defaultMessage="Chứng nhận đăng ký xe"
                    />
                  </Col>
                  <Col span={12}>
                    {myTicket.vehicleRegistrationImage ?
                      <>
                        <div style={{ margin: '10px', maxWidth: '200px', display: 'inline-block' }}>
                          <Image src={JSON.parse(myTicket.vehicleRegistrationImage).front} height={100} style={{ marginRight: '20px' }} />
                        </div>
                        <div style={{ margin: '10px', maxWidth: '200px', display: 'inline-block' }}>
                          <Image src={JSON.parse(myTicket.vehicleRegistrationImage).back} height={100} />
                        </div>
                      </>
                      : <>
                        <FormattedMessage
                          id="pages.ticket.me.imageNone"
                          defaultMessage="Chưa có hình ảnh"
                        />
                      </>
                    }
                  </Col>
                </Row>
                <Row style={{ marginBottom: '10px' }}>
                  <Col span={12} style={{ fontWeight: 600 }}>
                    <FormattedMessage
                      id="pages.ticket.me.citizenIdentification"
                      defaultMessage="Căn cước công dân"
                    />
                  </Col>
                  <Col span={12}>
                    {myTicket.citizenIdentificationImage ?
                      <>
                        <div style={{ margin: '10px', maxWidth: '200px', display: 'inline-block' }}>
                          <Image src={JSON.parse(myTicket.citizenIdentificationImage).front} height={100} />
                        </div>
                        <div style={{ margin: '10px', maxWidth: '200px', display: 'inline-block' }}>
                          <Image src={JSON.parse(myTicket.citizenIdentificationImage).back} height={100} />
                        </div>
                      </>
                      : <>
                        <FormattedMessage
                          id="pages.ticket.me.imageNone"
                          defaultMessage="Chưa có hình ảnh"
                        />
                      </>
                    }
                  </Col>
                </Row>
                <Row style={{ marginBottom: '10px' }}>
                  <Col span={12} style={{ fontWeight: 600 }}>
                    <FormattedMessage
                      id="pages.ticket.provide.status"
                      defaultMessage="Trạng thái"
                    />
                  </Col>
                  <Col span={12}>
                    <div className={data.find((o) => o.status === myTicket.status)?.color}>
                      {myTicket.status}
                    </div>
                  </Col>
                </Row>
                <Row style={{ marginBottom: '10px' }}>
                  <Col span={12} style={{ fontWeight: 600 }}>
                    <FormattedMessage
                      id="pages.ticket.management.table.code"
                      defaultMessage="Số vé xe"
                    />
                  </Col>
                  <Col span={12}>
                    {myTicket.code}
                  </Col>
                </Row>
                <Row>
                  <Col span={12}>
                    {<Button
                      type="primary"
                      key="primary"
                      onClick={() => {
                        handleCreateUpdateModalVisible(true);
                      }}
                      disabled={!(myTicket.status === requestTicketStatus.PENDING)}
                      style={{ display: 'block' }}
                    >
                      <FormattedMessage id="pages.ticket.management.update" defaultMessage="Cập nhật vé xe" />
                    </Button>}
                  </Col>
                  <Col span={12}>
                    <Button
                      type="primary"
                      key="primary"
                      onClick={() => {
                        handleReturnModal(true);
                      }}
                      disabled={!(myTicket.status === requestTicketStatus.APPROVED)}
                      style={{ display: 'block' }}
                    >
                      <FormattedMessage id="pages.ticket.return" defaultMessage="Trả vé xe" />
                    </Button>
                  </Col>
                </Row>
              </PageContainer>
            </>)
            : (<>
              <h2 style={{ display: 'block' }}>
                <FormattedMessage
                  id="pages.ticket.me.countTicket"
                  defaultMessage="Số lượng vé xe còn trống"
                />: {listEmptyTicket?.length}
              </h2>
              <Button
                type="primary"
                key="primary"
                onClick={() => {
                  handleCreateUpdateModalVisible(true);
                }}
                style={{ display: 'block' }}
              >
                <PlusOutlined />{' '} <FormattedMessage id="pages.ticket.me.buttonRequest" defaultMessage="Yêu cầu cấp vé xe" />
              </Button>
            </>)
          }
          <CreateUpdateRequest
            onSubmit={async (value, cb) => {
              if (!myTicket || !myTicket?.userId) {
                const success = await handleAdd(value, initialState?.currentUser?.id);
                if (success) {
                  handleCreateUpdateModalVisible(false);
                  history.push(ROUTES.TICKET_ME);
                  if (typeof cb === 'function') {
                    cb();
                  }
                }
                return;
              }
              const success = await handleUpdate(value, myTicket.id);
              if (success) {
                handleCreateUpdateModalVisible(false);
                history.push(ROUTES.TICKET_ME);
                if (typeof cb === 'function') {
                  cb();
                }
              }
            }}
            onCancel={() => {
              handleCreateUpdateModalVisible(false);
            }}
            modalVisible={createUpdateModalVisible}
            values={myTicket}
            initState={initialState}
          />
          <Modal
            title={
              <FormattedMessage
                id="pages.ticket.me.return.ask"
                defaultMessage="Bạn có muốn trả vé xe không"
              />
            }
            visible={returnModal}
            width='800px'
            onCancel={() => {
              form.resetFields();
              handleReturnModal(false)
            }
            }
            onOk={() => {
              form.submit()
            }}
            okText={
              <FormattedMessage
                id="pages.ticket.return"
                defaultMessage="Trả vé xe"
              />
            }
            cancelText={
              <FormattedMessage
                id="pages.ticket.me.return.cancel"
                defaultMessage="Hủy"
              />
            }
            forceRender={true}
          >
            <Form
              form={form}
              labelCol={{ span: 4 }}
              wrapperCol={{ span: 20 }}
              layout="horizontal"
              name="noteForm"
              onFinish={(v: Record<string, any>) => {
                handleReturnTicket(v as FormValueType, myTicket?.id)
                handleReturnModal(false)
                form.resetFields()
              }}
            >
              <ProFormTextArea
                label={
                  <FormattedMessage
                    id="pages.ticket.me.return.reason"
                    defaultMessage="Lý do"
                  />
                }
                name='description'
                rules={[
                  {
                    required: true,
                    message: (
                      <FormattedMessage
                        id="pages.ticket.management.form.rule"
                        defaultMessage="Bạn cần điền trường này"
                      />
                    ),
                  },
                ]}
              />
            </Form>
          </Modal>
        </PageContainer>
        : <h2>
          <FormattedMessage
            id='pages.ticket.me.notification'
            defaultMessage='Bạn chưa thể tạo vé xe!'
          />
        </h2>
      }
    </>
  )
}

export default MyTicket