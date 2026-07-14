import React from 'react';
import type { ProColumns } from '@ant-design/pro-table';
import { InfoCircleOutlined, CheckOutlined } from '@ant-design/icons';
import { FormattedMessage, Link } from 'umi';
import { cvStatus, TestCv } from '@/consts/cv';
import { Checkbox, Tag } from 'antd';
import { CheckboxChangeEvent } from 'antd/lib/checkbox';
import { MultipleRequest } from '@/consts/request';
import { ROUTES } from '@/consts/route';

export const configColumns = (pa: {
  onUpdate: (e: API.CvListItem) => void;
  onReview: (e: API.CvListItem, type: String, checked: boolean) => void;
  checkAccess: ACCESS.Check;
}): ProColumns<API.CvListItem>[] => {
  const map = new Map();
  const cols: ProColumns<API.CvListItem>[] = [
    {
      search: false,
      render: (_, record: API.CvListItem) => [
        <React.Fragment key="update">
          <div>
            <Checkbox
              onChange={(e: CheckboxChangeEvent) => {
                pa.onReview(record, MultipleRequest, e?.target?.checked);
              }}
            />
          </div>
        </React.Fragment>,
      ]
    },
    {
      title: (
        <FormattedMessage
          id="pages.cv.createForm.code"
          defaultMessage="Ma CV"
        />
      ),
      dataIndex: 'code',
    },
    {
      title: (
        <FormattedMessage
          id="pages.cv.table.name"
          defaultMessage="Tên"
        />
      ),
      dataIndex: 'name',
      render: (_, record) => {
        return <Link to={`${ROUTES.RECRUITMENT_CVS}${record?.id}`}>{record?.name}</Link>;
      }
    },
    {
      title: (
        <FormattedMessage
          id="pages.cv.table.importer"
          defaultMessage="Vị trí ứng tuyển"
        />
      ),
      dataIndex: 'importer',
    },
    {
      title: (
        <FormattedMessage
          id="pages.cv.table.level"
          defaultMessage="Level"
        />
      ),
      dataIndex: 'level',
      valueType: 'select',
      hideInTable: true,
      valueEnum: {
        Intern: {
          text: 'Intern',
          status: 'Intern',
        },
        Fresher: {
          text: 'Fresher',
          status: 'Fresher',
        },
        Junior: {
          text: 'Junior',
          status: 'Junior',
        },
        'Junior+': {
          text: 'Junior +',
          status: 'Junior +',
        },
        Middle: {
          text: 'Middle',
          status: 'Middle',
        },
        'Middle +': {
          text: 'Middle +',
          status: 'Middle +',
        },
        Senior: {
          text: 'Senior',
          status: 'Senior',
        },
        'Senior +': {
          text: 'Senior +',
          status: 'Senior +',
        },
      }
    },
    {
      title: (
        <FormattedMessage
          id="pages.cv.table.skill"
          defaultMessage="skills"
        />
      ),
      dataIndex: 'skills',
      valueType: 'treeSelect',
      hideInTable: true,
      fieldProps: {
        options: TestCv,
        fieldNames: {
          children: 'job',
          label: 'label',
        },
        showSearch: true,
        multiple: true,
      },
    },
    {
      title: (
        <FormattedMessage
          id="pages.cv.table.email"
          defaultMessage="Email"
        />
      ),
      dataIndex: 'email'
    },
    {
      title: (
        <FormattedMessage
          id="pages.cv.table.phoneNumber"
          defaultMessage="Số điện thoại"
        />
      ),
      dataIndex: 'phone'
    },
    {
      hideInSearch: true,
      title: (
        <FormattedMessage
          id="pages.cv.table.skill"
          defaultMessage="Kĩ năng"
        />
      ),
      dataIndex: 'skillId',
      render: (_, record) => {
        return record?.skills?.map((x) => typeof x !== 'string' && x?.label).join(' | ')
      }
    },
    {
      title: (
        <FormattedMessage
          id="pages.cv.table.link"
          defaultMessage="Link Contact"
        />
      ),
      dataIndex: 'link_contact',
      render: (_, record) => {
        return <a href={record?.link_cv}> {record?.link_cv}</a>;
      }
    },
    {
      title: (
        <FormattedMessage
          id="pages.cv.table.status"
          defaultMessage="Trạng thái"
        />
      ),
      dataIndex: 'status',

      render: (_, record) => {
        if (record.status === cvStatus.OPEN)
          return <Tag color={'success'} style={{ width: "80px", height: "25px", textAlign: "center", }}>{record.status}</Tag>
        if (record.status === cvStatus.ON_JOB)
          return <Tag color={'blue'} style={{ width: "80px", height: "25px", textAlign: "center", }}>{record.status}</Tag>
        if (record.status === cvStatus.CLOSE)
          return <Tag color={'error'} style={{ width: "80px", height: "25px", textAlign: "center", }}>{record.status}</Tag>
        return;
      },

      valueEnum: {
        OPEN: {
          text: cvStatus.OPEN,
          status: cvStatus.OPEN
        },
        ON_JOB: {
          text: cvStatus.ON_JOB,
          status: cvStatus.ON_JOB
        },
        CLOSE: {
          text: cvStatus.CLOSE,
          status: cvStatus.CLOSE
        }
      }
    },
    {
      title: (
        <FormattedMessage
          id="pages.searchTable.updateForm.customer.actionLabel"
          defaultMessage="Hành động"
        />
      ),
      dataIndex: 'option',
      valueType: 'option',
      render: (_, record: API.CvListItem) => [
        <React.Fragment key="update">
          {pa.checkAccess.createUpdateCv && (
            <>
              <div title={'Info'}>
                <InfoCircleOutlined
                  style={{ color: '#1890ff', fontSize: '25px' }}
                  onClick={() => {
                    pa.onUpdate(record);
                  }}
                />
              </div>
              {pa.checkAccess.createUpdateCv && (
                <div title={'Candidate accepted the offer'}>
                  <CheckOutlined
                    style={{ color: '#52c41a', fontSize: '25px' }}
                    onClick={() => {
                    }}
                  />
                </div>
              )}
            </>
          )}
        </React.Fragment>,
      ],
    },
  ];
  return cols;
};
