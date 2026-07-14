import access from '@/access';
import { PageContainer } from "@ant-design/pro-layout"
import ProTable, { ActionType } from "@ant-design/pro-table";
import { useRef, useState } from "react";
import { configColumns } from "./column";
import { message } from "antd";
import { history, useIntl, useModel } from "umi";
import type { ResponseError } from 'umi-request';
import CreateOnBoard, { FormValueTypeOnBoard } from "./components/CreateOnBoard";
import CreateUpdateOnBoard from "./components/CreateUpdateOnBoard";
import { convertDataCreate } from "./helper";
import { addOnBoard, listOnBoard, updateOnBoard } from "@/services/lotus/onboard";
import { ROUTES } from '@/consts/route';
const ViewOnBoard: React.FC = () => {
  const [currentRow, setCurrentRow] = useState<API.OnBoardListItem>();
  const [createOnBoard, handleCreateOnBoard] = useState<boolean>(false);
  const [createUpdateOnBoard, handleCreateUpdateOnBoard] = useState<boolean>(false);
  const actionRef = useRef<ActionType>();
  const { initialState } = useModel('@@initialState');
  const checkAccess = access(initialState);
  const intl = useIntl();
  const handleAdd = async (fields: FormValueTypeOnBoard) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.creating',
        defaultMessage: 'Đang tạo....'
      })
    );
    try {
      await addOnBoard(convertDataCreate(fields));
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
  const handleUpdate = async (fields: FormValueTypeOnBoard, id: string) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.updateing',
        defaultMessage: 'Đang tạo....'
      })
    );
    try {
      await updateOnBoard(fields, id);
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
  const columns = configColumns({
    onCreate: async (e: API.OnBoardListItem) => {
      handleCreateOnBoard(true);
      let customRequest = e;
      setCurrentRow({ ...customRequest });
    },
    onUpdate: async (e: API.OnBoardListItem) => {
      handleCreateUpdateOnBoard(true);
      setCurrentRow(e);
    },
    checkAccess,
  });
  return (
    <PageContainer>
      <ProTable<API.OnBoardListItem, API.OnBoardQueryParams >
        actionRef={actionRef}
        rowKey="id"
        columns={columns}
        request={listOnBoard}
        search={{ labelWidth: 120 }}
      >
      </ProTable>
      <CreateOnBoard
        modalVisible={createOnBoard}
        onSubmit={async (value, cb) => {
          if (!currentRow || !currentRow?.id) {
            const success = await handleAdd(value);
            if (success) {
              handleCreateOnBoard(false);
              history.push(ROUTES.RECRUITMENT_ONBOARD);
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
            handleCreateOnBoard(false);
            setCurrentRow(undefined);
            history.push(ROUTES.RECRUITMENT_ONBOARD);
            if (actionRef.current && actionRef.current.reloadAndRest) {
              actionRef?.current?.reloadAndRest();
            }
            if (typeof cb === 'function') {
              cb();
            }
          }
        }}
        onCancel={() => {
          handleCreateOnBoard(false);
        }}
        values={currentRow}
      />
      <CreateUpdateOnBoard
        modalVisible={createUpdateOnBoard}
        currentRow={currentRow}
        onSubmit={async (value, cb) => {
          if (!currentRow || !currentRow?.id) {
            const success = await handleAdd(value);
            if (success) {
              handleCreateUpdateOnBoard(false);
              history.push(ROUTES.RECRUITMENT_ONBOARD);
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
            handleCreateUpdateOnBoard(false);
            setCurrentRow(undefined);
            history.push(ROUTES.RECRUITMENT_ONBOARD);
            if (actionRef.current && actionRef.current.reloadAndRest) {
              actionRef?.current?.reloadAndRest();
            }
            if (typeof cb === 'function') {
              cb();
            }
          }
        }}
        onCancel={() => {
          handleCreateUpdateOnBoard(false);
        }}
        values={currentRow}
      />
    </PageContainer>
  )
}
export default ViewOnBoard;