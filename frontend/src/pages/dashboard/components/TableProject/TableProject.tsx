import access from '@/access';
import { PAGE_SIZE } from '@/utils/consts';
import { PageContainer } from '@ant-design/pro-components';
import ProTable, { ActionType } from '@ant-design/pro-table';
import { useModel } from 'umi';
import { configColumns } from './columnProject';
import style from '../style.less';
import { meMyProjects } from '@/services/lotus/me';
import { useEffect, useMemo, useRef, useState } from 'react';
import { projectStatus } from '@/consts/project';
import { getDashboardProject } from '@/services/lotus/project';
import PagingTotal from '@/pages/users/components/PagingTotal';
import { configAllColumns } from './columnAllProject';
import FilterBar from './FilterBar';

const TableProject = () => {
  const { initialState } = useModel('@@initialState');
  const actionRef = useRef<ActionType>();
  const checkAccess = access(initialState);
  const columnsAllProject = configAllColumns({
    checkAccess,
  })
  const columnsMyProject = configColumns({
    checkAccess,
  });

  const initValueFilter = useMemo(() => {
    return {
      current: 1,
      status: projectStatus.IN_PROGRESS,
    };
  }, []);
  const [valueFilter, setValueFilter] = useState<API.ProjectQueryParams | API.UserProjectQueryParam>(initValueFilter);

  const handleChangeValueFilter = (value: API.ProjectQueryParams | API.UserProjectQueryParam) => {
    setValueFilter({ ...valueFilter, ...value });
  };

  const [dataTableAllProject, setDataTableAllProject] = useState<API.ProjectListItem[]>([]);
  const [dataTableProject, setDataTableProject] = useState<API.UserProjectListItem[]>([]);
  useEffect(() => {
    getDashboardProject(valueFilter, { current: 1, })
      .then((data) => {
        setDataTableAllProject(data.data || []);
      })

    meMyProjects(valueFilter, { current: 1, })
      .then((data) => {
        setDataTableProject(data.data || []);
      })
  }, [valueFilter]);

  return (<>

    <PageContainer>
      {checkAccess.createAllocation ? (
        <>
          <FilterBar
            handleChangeFilter={handleChangeValueFilter}
          />
          <ProTable<API.ProjectListItem, API.ProjectQueryParams>
            debounceTime={300}
            actionRef={actionRef}
            pagination={{
              pageSize: PAGE_SIZE,
              showTotal: (total, [rangeStart, rangeEnd]) => <PagingTotal rangeStart={rangeStart} rangeEnd={rangeEnd} total={total} />,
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
            request={getDashboardProject}
            columns={columnsAllProject}
            rowClassName={(record) => {
              switch (record.status) {
                case projectStatus.IN_PROGRESS:
                  return style.rowActive;
                case projectStatus.NOT_STARTED:
                  return style.rowWarning;
                case projectStatus.CLOSED:
                  return style.rowClose;
                default:
                  return;
              }
            }}
            options={{ density: false, reload: false}}
            dataSource={dataTableAllProject}
          />
        </>
      ) : (
        <>
          <FilterBar
            handleChangeFilter={handleChangeValueFilter}
          />
          <ProTable<API.UserProjectListItem, API.UserProjectQueryParam>
            actionRef={actionRef}
            rowKey="id"
            search={false}
            request={meMyProjects}
            columns={columnsMyProject}
            pagination={{
              showTotal: (total, [rangeStart, rangeEnd]) => <PagingTotal rangeStart={rangeStart} rangeEnd={rangeEnd} total={total} />,
            }}
            rowClassName={(record) => {
              switch (record?.project?.status) {
                case projectStatus.IN_PROGRESS:
                  return style.rowActive;
                case projectStatus.NOT_STARTED:
                  return style.rowWarning;
                case projectStatus.CLOSED:
                  return style.rowClose;
                default:
                  return;
              }
            }}
            options={{ density: false, reload: false}}
            dataSource={dataTableProject}
          />
        </>
      )}
    </PageContainer>
  </>
  );
};
export default TableProject;
