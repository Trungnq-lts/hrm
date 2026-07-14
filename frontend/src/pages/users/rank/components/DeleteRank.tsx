import { deleteRank } from '@/services/lotus/rank';
import { Modal, message } from 'antd';
import { ReactElement, memo } from 'react';
import { useIntl } from 'umi';

interface DeleteRankProps {
  toggleModal: () => void;
  rank: API.RankListItem;
  isOpen: boolean;
  actionRef: any;
}

const DeleteRank = ({ toggleModal, rank, isOpen, actionRef }: DeleteRankProps): ReactElement => {
  const intl = useIntl();

  const titleText =
    intl.formatMessage({
      id: 'pages.user.rank.form.delete.title',
      defaultMessage: 'Bạn muốn xóa ',
    }) + rank.name;

  const okText = intl.formatMessage({
    id: 'pages.user.rank.form.button.delete',
    defaultMessage: 'Xóa',
  });

  return (
    <Modal
      title={titleText}
      visible={isOpen}
      forceRender={true}
      width="400px"
      onCancel={() => {
        toggleModal();
      }}
      okText={okText}
      onOk={async () => {
        if (rank.id) {
          try {
            await deleteRank(rank.id);
            message.success(
              intl.formatMessage({
                id: 'pages.user.rank.message.deleted',
                defaultMessage: 'Đã xóa rank',
              }),
            );
            actionRef.current.reload();
            toggleModal();
          } catch (error) {
            message.success(
              intl.formatMessage({
                id: 'pages.user.rank.message.delete.error',
                defaultMessage: 'Lỗi xóa rank',
              }),
            );
            actionRef.current.reload();
          }
        }
      }}></Modal>
  );
};

export default memo(DeleteRank);
