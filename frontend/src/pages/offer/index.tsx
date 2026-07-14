import { addOffer, listOffer, updateOffer, updateStatusOffer } from "@/services/lotus/offer";
import { PageContainer } from "@ant-design/pro-layout"
import ProTable, { ActionType } from "@ant-design/pro-table";
import { useRef, useState } from "react";
import { configColumns } from "./columns"
import { message, Modal } from "antd";
import { history, useIntl } from "umi";
import type { ResponseError } from 'umi-request';
import CreateUpdateOffer, { FormValueTypeOffer } from "./components/CreateUpdateOffer";
import { convertDataCreate } from "./helper";
import SendMail from "./components/SendMail";
import { ROUTES } from "@/consts/route";
const ViewTableOffer: React.FC = () => {
  const [currentRow, setCurrentRow] = useState<API.OfferListItem>();
  const [createUpdateModalVisible, handleCreateUpdateModalVisible] = useState<boolean>(false);
  const actionRef = useRef<ActionType>();
  const intl = useIntl();
  const [sendMail, setSendMail] = useState<boolean>(false)
  const [listData, setListData] = useState<API.OfferListItem>();
  const handleAdd = async (fields: FormValueTypeOffer) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.creating',
        defaultMessage: 'Đang tạo....'
      })
    );
    try {
      await addOffer(convertDataCreate(fields));
      hide();
      message.success(
        intl.formatMessage({ id: 'component.message.addedSuccessfully', defaultMessage: 'Thêm mới thành công!' })
      );
      return true;
    } catch (error) {
      hide();
      const e = error as ResponseError<API.ResError>;
      const { data } = e;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg }));
      return false;
    }
  };

  const handleUpdate = async (fields: FormValueTypeOffer, id: string) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.updateing',
        defaultMessage: 'Đang tạo....'
      })
    );
    try {
      await updateOffer(fields, id);
      hide();
      message.success(
        intl.formatMessage({ id: 'component.message.updated', defaultMessage: 'Thêm mới thành công!' })
      );
      return true;
    } catch (error) {
      hide();
      const e = error as ResponseError<API.ResError>;
      const { data } = e;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg }));
      return false;
    }
  };

  const handleApproveOffer = (offer: API.OfferListItem, status: string) => {
    Modal.confirm({
      title: intl.formatMessage({
        id: 'pages.searchTable.offer.approve',
        defaultMessage: 'Bạn chắc chắn đồng ý offer này?',
      }),
      onOk() {
        const id = offer?.id ?? '';
        const data: API.OfferListItem = { status };
        handleApproveFromApi(id, data);
      },
      onCancel() { },
    });
  };

  const handleApproveFromApi = async (id: string, data: API.OfferListItem) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.approveRejectHandling', defaultMessage: 'Đang xử lý ...' }));
    try {
      await updateStatusOffer(id, data);
      hide();
      message.success(intl.formatMessage({ id: 'component.message.approveHandle', defaultMessage: 'Đã chấp thuận!' }));
      if (actionRef.current) {
        actionRef.current.reload();
      }
      return true;
    } catch (e) {
      hide();
      const error = e as ResponseError<API.ResError>;
      const { data } = error;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg }));
      return false;
    }
  };

  const columns = configColumns({
    onUpdate: async (e: API.OfferListItem) => {
      handleCreateUpdateModalVisible(true);
      let customRequest = e;
      setCurrentRow({ ...customRequest });
    },
    onSendMail: async (e: API.OfferListItem) => {
      setSendMail(true);
      setListData(e)
      let customRequest = e;
      setCurrentRow({ ...customRequest });
    },
    onApprove: async (e: API.OfferListItem, status: string) => {
      handleApproveOffer(e, status)
    }
  });
  return (
    <PageContainer>
      <ProTable<API.OfferListItem, API.OfferQueryParams >
        actionRef={actionRef}
        rowKey="id"
        columns={columns}
        request={listOffer}
        search={{ labelWidth: 120 }}

      >

      </ProTable>
      <CreateUpdateOffer
        modalVisible={createUpdateModalVisible}
        onSubmit={async (value, cb) => {
          if (!currentRow || !currentRow?.id) {
            const success = await handleAdd(value);
            if (success) {
              handleCreateUpdateModalVisible(false);
              history.push(ROUTES.RECRUITMENT_OFFER);
              if (actionRef.current && actionRef.current.reloadAndRest) {
                actionRef?.current?.reloadAndRest();
              }
              if (typeof cb === 'function') {
                cb();
              }
            }
            return;
          }

          const success = await handleUpdate(value, currentRow.id);
          if (success) {
            handleCreateUpdateModalVisible(false);
            setCurrentRow(undefined);
            history.push(ROUTES.RECRUITMENT_OFFER);
            if (actionRef.current && actionRef.current.reloadAndRest) {
              actionRef?.current?.reloadAndRest();
            }
            if (typeof cb === 'function') {
              cb();
            }
          }
        }}
        onCancel={() => {
          handleCreateUpdateModalVisible(false);
        }}
        values={currentRow}
      />

      <SendMail
        listData={listData}
        modalVisible={sendMail}
        onSubmit={async (value, cb) => {
          setSendMail(false);
          setCurrentRow(undefined);
        }}
        onCancel={() => {
          setSendMail(false);
          setCurrentRow(undefined)
        }}
        values={currentRow}
      />
    </PageContainer>
  )
}

export default ViewTableOffer;