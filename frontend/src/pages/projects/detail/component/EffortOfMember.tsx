import Statistical from '../component/StatisticalOfMember';
import { Modal } from 'antd';
export type FormValueTypeOffer = {} & Partial<API.OfferListItem>;
export type UpdateFormProps = {
  // setModalVisible: boolean;
  modalVisible: boolean;
  onCancel: () => void;
  user: {
    username: string,
    userId: string
  };
}
const ModalEffortOfMember: React.FC<UpdateFormProps> = ({
  modalVisible,
  onCancel,
  user,
}) => {
  return (
    <Modal
      visible={modalVisible}
      width="100%"
      title={user.username }
      cancelText='Close'
      okText
      onCancel={() => {
        onCancel();
      }}
    >
      <Statistical userId={user.userId} />
    </Modal >
  )
}

export default ModalEffortOfMember;
