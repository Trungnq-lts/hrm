import { CheckOutlined, InfoCircleOutlined, MailOutlined } from '@ant-design/icons';
import { ProColumns } from '@ant-design/pro-table';
import { FormattedMessage, Link, useIntl, useModel } from 'umi';
import { useState } from 'react';
import { candidateStatus } from '@/consts/jobs';
import CreateInterView, { FormValueTypeInterView } from './components/CreateInterview';
import { message } from 'antd';
import { addInterviews } from '@/services/lotus/interviews';
import { convertCreate } from './helper';
import type { ResponseError } from 'umi-request';
import access from '@/access';
import SendMail from './components/SendMail';
import { ROUTES } from '@/consts/route';

export const configColumns = (
  id?: string,
  jobName?: string,
  value?: FormValueTypeInterView | undefined,
): ProColumns<API.CandidateListItem>[] => {
  const [CreateAddModalVisible, handleCreateAddModalVisible] = useState<boolean>(false);
  const [IdCV, setIdCV] = useState<string>();
  const [job, setJob] = useState<any>();
  const [positionId, setPositionId] = useState<string | undefined>();
  const { initialState } = useModel('@@initialState');
  const checkAccess = access(initialState);
  const [sendMail, setSendMail] = useState<boolean>(false);
  const [listData, setListData] = useState<{ name: string; job: string; date?: string }>({
    name: '',
    job: '',
    date: '',
  });
  const [props, setProps] = useState<FormValueTypeInterView>({});
  const intl = useIntl();
  const handleAddInterviews = async (values: FormValueTypeInterView) => {
    const hide = message.loading(
      intl.formatMessage({
        id: 'component.message.creating',
        defaultMessage: 'Đang tạo....',
      }),
    );
    try {
      await await addInterviews(convertCreate(values, IdCV, positionId!));
      hide();
      message.success(
        intl.formatMessage({
          id: 'component.message.addedSuccessfully',
          defaultMessage: 'Thêm mới thành công!',
        }),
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
  const cols: ProColumns<API.CandidateListItem>[] = [
    {
      title: (
        <FormattedMessage
          id="pages.candidate.table.experience"
          defaultMessage="Số năm kinh nghiệm"
        />
      ),
      dataIndex: 'experience',
      hideInTable: true,
    },
    {
      title: <FormattedMessage id="pages.candidate.table.name" defaultMessage="Họ tên" />,
      dataIndex: 'name',
      width: 190,
      render: (_, record) => {
        return <Link to={`${ROUTES.RECRUITMENT_CVS}${record?.cv?.id}`}>{record?.cv?.name}</Link>;
      },
    },
    {
      title: (
        <FormattedMessage
          id="pages.candidate.table.applyposition"
          defaultMessage="Vị trí ứng tuyển"
        />
      ),
      render: (_, record) => {
        return record?.cv?.position;
      },
      hideInSearch: true,
    },
    {
      title: <FormattedMessage id="pages.candidate.table.email" defaultMessage="Email" />,
      dataIndex: 'email',
      render: (_, record) => {
        return record?.cv?.email;
      },
    },
    {
      title: (
        <FormattedMessage id="pages.candidate.table.numberphone" defaultMessage="Số điện thoại" />
      ),
      dataIndex: 'phone',
      render: (_, record) => {
        return record?.cv?.phone;
      },
      hideInSearch: true,
    },
    {
      title: <FormattedMessage id="pages.candidate.table.evaluate" defaultMessage="Đánh giá" />,
      dataIndex: 'evaluete',
      hideInSearch: true,
    },
    {
      title: <FormattedMessage id="pages.candidate.table.status" defaultMessage="Trạng thái" />,
      dataIndex: 'status',
      valueEnum: {
        IN_PROGRESS: {
          text: candidateStatus.NEW,
          status: candidateStatus.NEW,
        },
        IN_STARTED: {
          text: candidateStatus.PASS,
          status: candidateStatus.PASS,
        },
        CLOSE: {
          text: candidateStatus.FAIL,
          status: candidateStatus.FAIL,
        },
      },
    },
    {
      title: <FormattedMessage id="pages.candidate.table.action" defaultMessage="Hành động" />,
      dataIndex: 'action',
      hideInSearch: true,
      render: (_, record: API.CandidateListItem) => [
        <>
          <div style={{ display: 'flex', marginLeft: '-10px' }}>
            {checkAccess.createInterview && (
              <div style={{ width: '20px', marginRight: '5px' }}>
                {record?.status && record.status === candidateStatus.PASS && (
                  <div
                    onClick={() => {
                      handleCreateAddModalVisible(true);
                      setIdCV(record.cv?.id);
                      setPositionId(id);
                      setJob(record?.jobRequestName);
                    }}>
                    <MailOutlined style={{ color: '#e91c1c', fontSize: '25px', cursor: 'pointer' }} />
                  </div>
                )}
              </div>
            )}
            <div style={{ display: 'flex', width: '20px' }}>
              <div style={{ margin: '0px 15px 0px 15px' }}>
                <InfoCircleOutlined style={{ color: '#1890ff', fontSize: '25px', cursor: 'pointer' }} />
              </div>
              <div>
                <CheckOutlined style={{ color: '#52c41a', fontSize: '25px', cursor: 'pointer' }} />
              </div>
            </div>
          </div>
          <CreateInterView
            jobName={jobName}
            props={value}
            modalVisible={CreateAddModalVisible}
            onCancel={() => {
              handleCreateAddModalVisible(false);
            }}
            onSendMail={(name: string, job: string, date?: string) => {
              setSendMail(true);
              setListData({ name, job, date });
            }}
            CvId={IdCV!}
            candidate={job}
            onSubmit={async (values, cb) => {
              setProps(values);
              cb();
            }}
          />
          <SendMail
            props={props}
            listData={listData}
            modalVisible={sendMail}
            onSubmit={async (value, cb) => {
              const success = await handleAddInterviews(value);
              if (success) {
                setSendMail(false);
                handleCreateAddModalVisible(false);
                if (typeof cb === 'function') cb();
              }
            }}
            onCancel={() => {
              setSendMail(false);
            }}
          />
        </>,
      ],
    },
  ];
  return cols;
};
