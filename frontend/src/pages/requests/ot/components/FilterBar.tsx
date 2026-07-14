import { AutoComplete, Col, DatePicker, Input, Row, Select } from "antd";
import { FormattedMessage } from "umi";
import styles from '../leave.less';
import moment from "moment";
import { listRequestStatus, requestStatus, requestType } from "@/consts/request";
import { DATE_FORMAT_MONTH } from "@/utils/format";

interface FilterBarProps {
  handleChangeFilter: (value: API.RequestQueryParams) => void;
  checkAccess: ACCESS.Check;
  users: API.UserIdAndName[];
  fetchProjects: API.ProjectList;
  reasons: API.ReasonListItem[];
}

const FilterBar = ({
  handleChangeFilter,
  checkAccess,
  fetchProjects,
  users,
  reasons,
}: FilterBarProps) => {

  const raws = fetchProjects?.data?.map((v: any) => ({ projectCode: v?.code, projectId: v?.id, projectTitle: v?.title }));
  const projectsMap: any[] = [];
  if (raws && raws.length > 0) {
    for (const v of raws) {
      projectsMap.push({ value: `${v?.projectTitle}`, key: `${v?.projectId}` });
    }
  }
  const userMap: any[] = [];
  if (users && users?.length > 0) {
    for (const v of users) {
      userMap.push({ value: `${v?.username}`, key: v?.username });
    }
  }
  const reasonMap: any[] = [];
  if (reasons && reasons?.length > 0) {
    for (const v of reasons) {
      if (v?.code.includes(requestType.OT)) reasonMap.push({ value: `${v?.title} - ${v?.content}`, key: v?.id })
    }
  }

  const requestStatusMap: any[] = [];
  if (listRequestStatus && listRequestStatus.length > 0) {
    for (const v of listRequestStatus) {
      requestStatusMap.push({ value: v?.text, key: v?.key })
    }
  }

  return (
    <Row className={styles.rowContainer}>
      <Row className={styles.oneRow}>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.request.usernameLabel"
              defaultMessage="Tài khoản"
            />}:
          </div>
          <Input
            allowClear
            onChange={(value) =>
              handleChangeFilter({ user: value?.target?.value }
              )}
            style={{ width: 200 }}>
          </Input>
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.request.projectLabel"
              defaultMessage="Dự án"
            />}:
          </div>
          <AutoComplete
            style={{ width: 200 }}
            options={projectsMap}
            allowClear
            showSearch
            onSelect={(value: any, option: any) => {
              handleChangeFilter({ project: option?.key })
            }}
            onClear={() => handleChangeFilter({ project: undefined })}
            filterOption={true}
          />
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.request.leaderLabel"
              defaultMessage="Quản lý dự án"
            />}:
          </div>
          <AutoComplete
            style={{ width: 200 }}
            options={userMap}
            allowClear
            showSearch
            onSelect={(value: any, option: any) => {
              handleChangeFilter({ conformer: value })
            }}
            onClear={() => handleChangeFilter({ conformer: undefined })}
            filterOption={true}
          />
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.request.statusLabel"
              defaultMessage="Trạng thái"
            />}:
          </div>
          <Select
            style={{ width: 200 }}
            options={requestStatusMap}
            allowClear
            onChange={(value, option) => {
              handleChangeFilter({ status: option?.key })
            }}
            defaultValue={checkAccess.approveLeaveRequestSpecialOrOt ? requestStatus.REVIEWED : null}
          />
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.request.typeLabel"
              defaultMessage="Type"
            />}:
          </div>
          <Select
            style={{ width: 250 }}
            options={reasonMap}
            allowClear
            onChange={(value, option) => {
              handleChangeFilter({ reasonId: option?.key })
            }}
          />
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.request.startTimeLabel"
              defaultMessage="Thời gian bắt đầu"
            />}:
          </div>
          <DatePicker
            style={{ width: 200 }}
            picker={'month'}
            format={DATE_FORMAT_MONTH}
            onChange={(e) => {
              const value = moment(e).format(DATE_FORMAT_MONTH)
              handleChangeFilter({ startAt: value !== 'Invalid date' ? value : undefined })
            }}
          />
        </Col>
      </Row>
    </Row>
  );
};

export default FilterBar;