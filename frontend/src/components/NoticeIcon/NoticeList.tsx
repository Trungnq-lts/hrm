import { Avatar, List, message, Modal } from 'antd';
import React, { useEffect, useState } from 'react';
import classNames from 'classnames';
import styles from './NoticeList.less';
import { useIntl, useModel } from 'umi';
import { parseJson } from '@/utils/json';
import { NotificationType } from '@/consts/notification';
import { acceptJobRequest, listJobs, rejectJobRequest } from '@/services/lotus/job-requests';
import access from '@/access';
import { JobRequestStatuses } from '@/consts/jobRequest';
import moment from 'moment';
import type { ResponseError } from 'umi-request';

export type NoticeIconTabProps = {
  count?: number;
  showClear?: boolean;
  showViewMore?: boolean;
  style?: React.CSSProperties;
  onClick?: (item: API.NoticeIconItem) => void;
  onClear?: () => void;
  emptyText?: string;
  clearText?: string;
  viewMoreText?: string;
  list: API.NoticeIconItem[];
  onViewMore?: (e: any) => void;
};
const NoticeList: React.FC<NoticeIconTabProps> = ({
  list = [],
  onClick,
  onClear,
  onViewMore,
  emptyText,
  showClear = true,
  clearText,
  viewMoreText,
  showViewMore = false,
}) => {

  const intl = useIntl();
  const { initialState } = useModel('@@initialState');
  const [jobRequests, setJobRequests] = useState<API.JobListItem[]>();
  const checkAccess = access(initialState);
  const [reload, setReload] = useState<boolean>(false);

  useEffect(() => {
    if (checkAccess.acceptRejectJobRequest) {
      async function fetchJobAPI() {
        const dataJobRequest = await listJobs();
        setJobRequests(dataJobRequest)
      }
      fetchJobAPI();
    }
  }, [list, reload]);

  const checkStatusJobRequest = (jobRequests: API.JobListItem[], item: API.NoticeIconItem) => {
    const dataItem: any = parseJson(item?.data);

    for (const jobRequest of jobRequests) {
      if (jobRequest?.id && jobRequest.status && jobRequest?.id === dataItem?.id && jobRequest?.status === JobRequestStatuses.NEW.toString()) {
        return true;
      }
    }
    return false;
  }

  const handleApproveReject = (item: API.NoticeIconItem, action: string) => {
    Modal.confirm({
      centered:true,
      title: intl.formatMessage({
        id: 'pages.request.createForm.confirmModal',
        defaultMessage: 'Bạn có chắc không',
      }),
      async onOk() {
        await handleApproveRejectFromApi(item, action);
      },
      onCancel() { },
    });
    return true;
  };


  const handleApproveRejectFromApi = async (item: API.NoticeIconItem, action: string) => {
    const hide = message.loading(intl.formatMessage({ id: 'component.message.approveRejectHandling', defaultMessage: 'Đang xử lý ...' }));
    try {
      if (action === 'ACCEPT') {
        const dataItem: any = parseJson(item?.data);
        await acceptJobRequest(dataItem?.id)
        setReload(!reload)
        hide();
        message.success(intl.formatMessage({ id: 'component.message.approveHandle', defaultMessage: 'Đã chấp thuận!' }));
        return true;
      }
      if (action === 'REJECT') {
        const dataItem: any = parseJson(item?.data);
        await rejectJobRequest(dataItem?.id)
        setReload(!reload)
        hide();
        message.success(intl.formatMessage({ id: 'component.message.rejectHandle', defaultMessage: 'Đã chấp thuận!' }));
        return true;
      }
      return true;
    } catch (error) {
      hide();
      const e = error as ResponseError<API.ResError>;
      const { data } = e;
      message.error(intl.formatMessage({ id: `error.${data?.msg}`, defaultMessage: data?.msg }));
      return false;
    }
  };


  if (!list || list.length === 0) {
    console.log('empty');
    return (
      <div className={styles.notFound}>
        <img
          src="https://gw.alipayobjects.com/zos/rmsportal/sAuJeJzSKbUmHfBQRzmZ.svg"
          alt="not found"
        />
        <div>{emptyText}</div>
      </div>
    );
  }

  return (
    <div>
      <List<API.NoticeIconItem>
        className={styles.list}
        dataSource={list}
        renderItem={(item, i) => {
          const itemCls = classNames(styles.item, {
            [styles.read]: item.isRead,
          });
          // eslint-disable-next-line no-nested-ternary
          const leftIcon = item.avatar ? (
            typeof item.avatar === 'string' ? (
              <Avatar className={styles.avatar} src={item.avatar} />
            ) : (
              <span className={styles.iconElement}>{item.avatar}</span>
            )
          ) : (<Avatar className={styles.avatar} src="/images/beat-brick-icon.png" />);

          return (
            <List.Item
              className={itemCls}
              key={item.key || i}
              onClick={() => {
                onClick?.(item);
              }}
            >
              <List.Item.Meta
                className={styles.meta}
                avatar={leftIcon}
                title={
                  <div className={styles.title}>
                    {intl.formatMessage({
                      id: item.title,
                      defaultMessage: item.title,
                    }, parseJson(item.data || ''))}
                    <div className={styles.extra}>
                      {
                        intl.formatMessage({
                          id: item.body,
                          defaultMessage: item.body,
                        }, parseJson(item.data || ''))}

                    </div>
                  </div>
                }
                description={
                  <div>
                    <div className={styles.description}>{item.description}</div>
                    <div className={styles.datetime}>{moment(item.createdAt).format('DD/MM/YYYY').toString()}</div>
                    {(item?.type === NotificationType.JOB_REQUEST?.toString()) &&
                      <div className={(jobRequests && item && checkStatusJobRequest(jobRequests, item)) ? styles.btnAccept : styles.hideBtnAccept} >
                        <a onClick={async () => {
                          handleApproveReject(item,'ACCEPT')
                        }} >ACCEPT</a>
                        <a onClick={async () => {
                          handleApproveReject(item,'REJECT')

                        }} >REJECT</a>
                      </div>}
                  </div>
                }
              />
            </List.Item>
          );
        }}
      />
      <div className={styles.bottomBar}>
        {showClear ? (
          <div onClick={onClear}>
            {clearText}
          </div>
        ) : null}
        {showViewMore ? (
          <div
            onClick={(e) => {
              if (onViewMore) {
                onViewMore(e);
              }
            }}
          >
            {viewMoreText}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default NoticeList;
