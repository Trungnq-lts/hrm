import { AutoComplete, Col, DatePicker, Input, Row, Select } from "antd";
import { FormattedMessage } from "umi";
import styles from '../leave.less';
import moment from "moment";
import { listRequestStatus, requestStatus, requestType } from "@/consts/request";
import { FilterBy, enumTime } from "@/consts/leave";
import { useState } from "react";
import { DATE_FORMAT, DATE_FORMAT_MONTH, DATE_FORMAT_YEAR } from "@/utils/format";

interface FilterBarProps {
  handleChangeFilter: (value: API.RequestQueryParams) => void;
  checkAccess: ACCESS.Check;
  dataDepartmentSearch: API.Department[];
  dataProjectsSearch: API.ProjectListItem[];
  users: API.UserIdAndName[];
  reasons: any;
}

const FilterBar = ({
  handleChangeFilter,
  checkAccess,
  dataDepartmentSearch,
  dataProjectsSearch,
  users,
  reasons,

}: FilterBarProps) => {

  const isHiddenDepartment = !checkAccess.listDepartment;
  const raws = dataDepartmentSearch?.map((v: any) => ({ departmentCode: v?.code, departmentId: v?.id, companyCode: v?.company?.code, companyId: v?.company?.id }));
  const departmentMap: any[] = [];
  if (raws && raws.length > 0) {
    for (const v of raws) {
      departmentMap.push({ key: `${v?.departmentId}`, value: `${v?.departmentCode} (${v?.companyCode})` });
    }
  }

  const projectSearch = dataProjectsSearch?.map((v: any) => ({ projectCode: v?.code, projectId: v?.id, projectName: v?.title }));
  const projectsMap: any[] = [];
  if (projectSearch && projectSearch.length > 0) {
    for (const project of projectSearch) {
      projectsMap.push({ key: project?.projectId, value: project?.projectName })
    }
  }

  const userMap = [];
  for (const v of users) {
    userMap.push({ key: `${v?.username}`, value: v?.username });
  }

  const requestStatusMap: any[] = [];
  if (listRequestStatus && listRequestStatus.length > 0) {
    for (const v of listRequestStatus) {
      requestStatusMap.push({ key: `${v?.key}`, value: v?.status })
    }
  }

  const reasonMap = [];
  if (reasons && reasons?.length > 0) {
    for (const v of reasons) {
      if (v?.code.includes(requestType.LEAVE)) reasonMap.push({ label: `${v?.title}`, value: `${v?.id}` })
    }
  }

  const [stateType, setstateType] = useState<string>(enumTime.Day.toLowerCase());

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
            style={{ width: 180 }}>
          </Input>
        </Col>
        <Col className={styles.oneColumn} style={{ display: isHiddenDepartment ? 'none' : 'block' }}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.user.onusLabel"
              defaultMessage="Phòng ban"
            />}:
          </div>
          <AutoComplete
            style={{ width: 180 }}
            options={departmentMap}
            allowClear
            showSearch
            onSelect={(value: any, option: any) => {
              handleChangeFilter({ department: option?.key })
            }}
            onClear={() => handleChangeFilter({ department: undefined })}
            filterOption={true}
          />
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.request.projectLabel"
              defaultMessage="Dự án"
            />}:
          </div>
          <AutoComplete
            style={{ width: 180 }}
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
            style={{ width: 180 }}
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
            style={{ width: 180 }}
            options={requestStatusMap}
            allowClear
            onChange={(value, option) => {
              handleChangeFilter({ status: option?.key })
            }}
            defaultValue={checkAccess.approveLeaveRequestSpecialOrOt ? requestStatus.PENDING : null}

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
              handleChangeFilter({ reasonId: value })
            }}
          />
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.request.filter"
              defaultMessage='Lọc theo'
            />}:
          </div>
          <Select
            style={{ width: 180 }}
            options={FilterBy}
            onChange={(value, option) => {
              setstateType(value.toLowerCase())
            }}
            defaultValue={enumTime.Day}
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
            style={{ width: 180 }}
            picker={stateType}
            format={stateType === enumTime.Month.toLocaleLowerCase() ? DATE_FORMAT_MONTH :
              stateType === enumTime.Day.toLocaleLowerCase() ? DATE_FORMAT : DATE_FORMAT_YEAR}
            onChange={(e) => {
              const value = moment(e).format(stateType === enumTime.Day.toLocaleLowerCase() ? DATE_FORMAT :
                stateType === enumTime.Month.toLocaleLowerCase() ? DATE_FORMAT_MONTH : DATE_FORMAT_YEAR)
              handleChangeFilter({ startAt: value !== 'Invalid date' ? value : undefined })
            }}
          />
        </Col>
      </Row>
    </Row>
  );
};

export default FilterBar;