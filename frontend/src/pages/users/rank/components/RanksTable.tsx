import { PAGE_SIZE } from '@/utils/consts';
import { PlusOutlined } from '@ant-design/icons';
import ProTable, { ActionType } from '@ant-design/pro-table';
import { Button } from 'antd';
import { ReactElement, memo, useRef, useState } from 'react';
import { FormattedMessage, useIntl, useModel } from 'umi';
import PagingTotal from '../../components/PagingTotal';
import access from '@/access';
import { configColumns } from '../columns';
import { listRank } from '@/services/lotus/rank';
import CreateUpdateRank from './CreateUpdateRank';
import DeleteRank from './DeleteRank';

const RanksTable = (): ReactElement => {
  const initRank = {
    id: '',
    name: '',
    code: '',
    rate: 0,
  };
  const { initialState } = useModel('@@initialState');
  const checkAccess = access(initialState);
  const intl = useIntl();
  const actionRef = useRef<ActionType>();
  const [openCreateUpdateModal, setOpenCreateUpdateModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [isCreate, setIsCreate] = useState(false);
  const [currentItem, setCurrentItem] = useState<API.RankListItem>(initRank);

  const toggleCreateUpdateModal = () => setOpenCreateUpdateModal(!openCreateUpdateModal);
  const toggleDeleteModal = () => setOpenDeleteModal(!openDeleteModal);
  const closeDeleteModal = () => {
    setCurrentItem(initRank);
    toggleDeleteModal();
  };
  const toggleIsCreate = () => {
    setIsCreate(!isCreate);
    toggleCreateUpdateModal();
  };

  const toggleUpdate = () => {
    setIsCreate(false);
    if (currentItem.id != '') setCurrentItem(initRank);
    toggleCreateUpdateModal();
  };

  const handleDelete = (rank: API.RankListItem) => {
    setCurrentItem({ ...rank });
    toggleDeleteModal();
  };

  const handleUpdate = (rank: API.RankListItem) => {
    setCurrentItem({ ...rank });
    toggleCreateUpdateModal();
  };

  const columns = configColumns({
    checkAccess,
    onDelete: handleDelete,
    onUpdate: handleUpdate,
  });

  return (
    <>
      <ProTable<API.RankListItem>
        debounceTime={300}
        actionRef={actionRef}
        pagination={{
          showSizeChanger: true,
          pageSize: PAGE_SIZE,
          showTotal: (total, [rangeStart, rangeEnd]) => (
            <PagingTotal rangeStart={rangeStart} rangeEnd={rangeEnd} total={total} />
          ),
        }}
        rowKey="id"
        form={{
          syncToUrl: (values, type) => {
            if (type === 'get') {
              return {
                ...values,
                created_at: [values.startTime, values.endTime],
              };
            }
            return values;
          },
        }}
        search={false}
        toolBarRender={() => {
          return [
            <Button
              type="primary"
              key="primary"
              onClick={toggleIsCreate}
              disabled={!checkAccess.createUpdateRank}>
              <PlusOutlined />{' '}
              <FormattedMessage id="pages.user.rank.create" defaultMessage="Thêm trình độ" />
            </Button>,
          ];
        }}
        request={(param) => {
          return listRank();
        }}
        columns={columns}
      />
      <CreateUpdateRank
        isCreate={isCreate}
        actionRef={actionRef}
        isOpen={openCreateUpdateModal}
        toggleUpdate={toggleUpdate}
        toggleCreate={toggleIsCreate}
        rank={currentItem}
      />
      <DeleteRank
        actionRef={actionRef}
        isOpen={openDeleteModal}
        toggleModal={closeDeleteModal}
        rank={currentItem}
      />
    </>
  );
};

export default memo(RanksTable);
