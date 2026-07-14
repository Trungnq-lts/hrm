import React from 'react';
import { useIntl, FormattedMessage, history } from 'umi';
import { Modal, Form, message, Button, Input } from 'antd';
import { createTicket } from '@/services/lotus/ticket';
import { convertDataCreateUpdate } from '../helper';
export type FormValueType = {} & Partial<API.TicketListItem>[];
import type { ResponseError } from 'umi-request';
import { ROUTES } from '@/consts/route';
import { MinusCircleOutlined, PlusOutlined } from '@ant-design/icons';

export type UpdateFormProps = {
  onCancel: () => void;
  modalVisible: boolean;
  actionRef: any;
};

const CreateTicket: React.FC<UpdateFormProps> = ({
  modalVisible,
  onCancel,
  actionRef
}) => {
  const intl = useIntl();
  const [form] = Form.useForm();

  const okText = {
    id: 'pages.ticket.management.form.create',
    defaultMessage: 'Tạo mới',
  };

  const titleText = intl.formatMessage({
    id: 'pages.ticket.management.create',
    defaultMessage: 'Thêm vé xe',
  });

  const handleAdd = async (fields: FormValueType) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.creating',
        defaultMessage: 'Đang tạo....',
      }),
    );
    const req: FormValueType = fields.map(item => {
      return convertDataCreateUpdate(item)
    })
    try {
      req && await createTicket(req as FormValueType);
      hide();
      message.success(
        intl.formatMessage({
          id: 'component.message.addedSuccessfully',
          defaultMessage: 'Thêm mới thành công!',
        }),
      );
      if (actionRef.current && actionRef?.current?.reload) {
        actionRef.current.reload();
      }
      return true;
    } catch (error) {
      hide();
      const e = error as ResponseError<API.ResError>;
      const { data } = e;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg }, { data: data?.data ?? '' }));
      return false;
    }
  };
  const handleRequest = (arrValue: string[]) => {
    return arrValue.map(item => {
      return {
        code: item
      }
    })
  }

  return (
    <Modal
      title={titleText}
      visible={modalVisible}
      forceRender={true}
      width="400px"
      onCancel={() => {
        form.resetFields();
        onCancel();
      }}
      okText={intl.formatMessage(okText)}
      onOk={() => {
        form.submit();
      }}
    >

      <Form
        form={form}
        onFinish={async (v: any) => {
          let arrValue: any[] = []
          if (v && v?.code) v?.code && arrValue.push(v?.code)
          if (v && v?.codePlus) {

            for (let item of v?.codePlus) {
              arrValue.push(item)
            }
          }
          const success = await handleAdd(handleRequest(arrValue) as API.TicketListItem[]);
          if (success) {
            history.push(ROUTES.TICKET_LIST);
            form.resetFields();
          }
          onCancel();
        }}
      >
        <div style={{ paddingBottom: '10px' }}>
          <FormattedMessage
            id="pages.ticket.management.create.message"
            defaultMessage="Vui lòng điền số vé xe:"
          />
        </div>

        <Form.Item
          validateTrigger={['onChange', 'onBlur']}
          label={
            <FormattedMessage
              id="pages.ticket.management.table.code"
              defaultMessage="Số vé xe"
            />}
          name='code'
          rules={[{
            required: true, message: (
              <FormattedMessage
                id="pages.ticket.management.form.rule"
                defaultMessage="Bạn cần điền trường này"
              />
            )
          }]}
        >
          <Input
            placeholder={intl.formatMessage({
              id: 'pages.ticket.management.table.code.placeholder',
              defaultMessage: 'VD: 123, 2A,...',
            })}
          />
        </Form.Item>
        <Form.List
          name="codePlus"
        >
          {(fields, { add, remove }, { errors }) => (
            <>
              {fields.map((field, index) => (
                <Form.Item
                  required={false}
                  key={field.key}
                  noStyle
                >
                  <Form.Item
                    {...field}
                    validateTrigger={['onChange', 'onBlur']}
                    label={
                      <FormattedMessage
                        id="pages.ticket.management.table.code"
                        defaultMessage="Số vé xe"
                      />}
                    name={index}
                    rules={[{
                      required: true, message: (
                        <FormattedMessage
                          id="pages.ticket.management.form.rule"
                          defaultMessage="Bạn cần điền trường này"
                        />
                      )
                    }]}
                    style={{ display: 'inline-flex' }}
                  >
                    <Input style={{ width: '100%', flex: 1 }} />
                  </Form.Item>
                  {fields.length > 0 ? (
                    <MinusCircleOutlined
                      style={{ color: 'red', fontSize: '24px', top: '4px', position: 'relative', marginLeft: '8px' }}
                      onClick={() => remove(field.name)}
                    />
                  ) : null}
                </Form.Item>
              ))}
              {fields.length < 9 && <Form.Item>
                <Button
                  type='primary'
                  ghost
                  icon={<PlusOutlined />}
                  style={{ border: 'none', textDecoration: 'underline', width: '60%' }}
                  onClick={() => add()}
                >
                  <FormattedMessage
                    id='pages.ticket.management.create'
                    defaultMessage='Thêm vé xe'
                  />
                </Button>
                <Form.ErrorList errors={errors} />
              </Form.Item>}
            </>
          )}
        </Form.List>
      </Form>
    </Modal>
  );
};

export default CreateTicket;
