import { createRank, updateRank } from '@/services/lotus/rank';
import { Form, Input, Modal, message } from 'antd';
import { ReactElement, memo, useEffect } from 'react';
import { FormattedMessage, useIntl } from 'umi';

interface CreateUpdateRankProps {
  toggleUpdate: () => void;
  toggleCreate: () => void;
  isCreate: boolean;
  isOpen: boolean;
  actionRef: any;
  rank: API.RankListItem;
}

const CreateUpdateRank = ({
  toggleUpdate,
  toggleCreate,
  actionRef,
  isCreate,
  isOpen,
  rank,
}: CreateUpdateRankProps): ReactElement => {
  const intl = useIntl();
  const [form] = Form.useForm();

  const titleText = isCreate
    ? intl.formatMessage({
      id: 'pages.user.rank.form.create.title',
      defaultMessage: 'Thêm trình độ',
    })
    : intl.formatMessage({
      id: 'pages.user.rank.form.update.title',
      defaultMessage: 'Cập nhật trình độ',
    });

  const okText = isCreate
    ? intl.formatMessage({
      id: 'pages.user.rank.form.button.create',
      defaultMessage: 'thêm mới',
    })
    : intl.formatMessage({
      id: 'pages.user.rank.form.button.update',
      defaultMessage: 'Cập nhật',
    });

  const requiredMessage = (
    <FormattedMessage
      id="pages.ticket.management.form.rule"
      defaultMessage="Bạn cần điền trường này"
    />
  );

  useEffect(() => {
    form.setFieldsValue({
      rate: rank.rate,
      code: rank.code,
      name: rank.name,
    });
  }, [rank]);

  return (
    <Modal
      title={titleText}
      visible={isOpen}
      forceRender={true}
      width="400px"
      onCancel={() => {
        form.resetFields();
        if (isCreate) toggleCreate();
        if (!isCreate) toggleUpdate();
      }}
      okText={okText}
      onOk={() => {
        form.submit();
      }}>
      <Form
        labelCol={{ span: 4 }}
        form={form}
        onFinish={async (v: any) => {
          if (isCreate) {
            try {
              await createRank({
                name: v.name,
                code: v.code,
                rate: +v.rate,
              });
              message.success(
                intl.formatMessage({
                  id: 'pages.user.rank.message.added',
                  defaultMessage: 'Đã thêm rank',
                }),
              );
              form.resetFields();
              toggleCreate();
            } catch (error) {
              message.error(
                intl.formatMessage({
                  id: 'pages.user.rank.message.add.error',
                  defaultMessage: 'Lỗi khi thêm rank',
                }),
              );
            }
          }
          if (!isCreate) {
            if (rank.id)
              try {
                await updateRank(rank.id, {
                  name: v.name,
                  rate: v.rate,
                });
                message.success(
                  intl.formatMessage({
                    id: 'pages.user.rank.message.updated',
                    defaultMessage: 'Đã cập nhật rank',
                  }),
                );
                toggleUpdate();
              } catch (error) {
                message.error(
                  intl.formatMessage({
                    id: 'pages.user.rank.message.update.error',
                    defaultMessage: 'Lỗi cập nhật rank',
                  }),
                );
              }
          }
          if (actionRef.current) actionRef.current.reload();
        }}>
        <Form.Item
          initialValue={isCreate ? '' : rank.code}
          validateTrigger={['onChange', 'onBlur']}
          label={<FormattedMessage id="pages.user.rank.form.label.code" defaultMessage="Code" />}
          name="code"
          rules={[
            {
              required: true,
              message: requiredMessage,
            },
          ]}>
          <Input disabled={!isCreate} />
        </Form.Item>

        <Form.Item
          initialValue={isCreate ? '' : rank.name}
          validateTrigger={['onChange', 'onBlur']}
          label={<FormattedMessage id="pages.user.rank.form.label.name" defaultMessage="Name" />}
          name="name"
          rules={[
            {
              required: true,
              message: requiredMessage,
            },
          ]}>
          <Input />
        </Form.Item>

        <Form.Item
          initialValue={isCreate ? 0.0 : rank.rate}
          validateTrigger={['onChange', 'onBlur']}
          label={<FormattedMessage id="pages.user.rank.form.label.rate" defaultMessage="Rate" />}
          name="rate"
          rules={[
            {
              required: true,
              message: requiredMessage,
            },
          ]}>
          <Input type="number" />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default memo(CreateUpdateRank);
