import { AutoComplete, Col, DatePicker, Input, Row, Select } from "antd";
import { FormattedMessage } from "umi";
import styles from '../index.styles.less';
import moment from "moment";
import { projectStatus, ContractProject } from "@/consts/project";
import { DATE_FORMAT_MONTH } from "@/utils/format";

interface FilterBarProps {
  handleChangeFilter: (value: API.ProjectQueryParams) => void;
  checkAccess: ACCESS.Check;
  fetchDepartment: any;
  users: any;
  valueFilter: any
}

const FilterBar = ({
  handleChangeFilter,
  checkAccess,
  fetchDepartment,
  users,
  valueFilter
}: FilterBarProps) => {

  const departmentMap: any[] = [];
  if (fetchDepartment && fetchDepartment.length > 0) {
    for (const v of fetchDepartment) {
      departmentMap.push({ value: `${v?.code} (${v?.company?.code})`, key: `${v?.id}` });
    }
  }

  const userMap: any[] = [];
  if (users && users?.length > 0) {
    for (const v of users) {
      userMap.push({ value: `${v?.username}`, key: `${v?.id}` });
    }
  }

  const statusMap: any[] = [];
  if (projectStatus) {
    for (let index in projectStatus) {
      statusMap.push({ value: projectStatus[index], key: projectStatus[index] });
    }
  }

  const contractMap: any[] = [];
  if (ContractProject)
    for (const v of ContractProject) contractMap.push({ value: v?.value, key: v?.value })

  return (
    <Row className={styles.rowContainer}>
      <Row className={styles.oneRow}>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.project.projectCodeLabel"
              defaultMessage="Code dự án"
            />}:
          </div>
          <Input
            allowClear
            onChange={(event) =>
              handleChangeFilter({ code: event?.target?.value }
              )}
            style={{ width: 200 }}>
          </Input>
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.project.projectNameLabel"
              defaultMessage="Tên dự án"
            />}:
          </div>
          <Input
            allowClear
            onChange={(event) =>
              handleChangeFilter({ title: event?.target?.value }
              )}
            style={{ width: 200 }}>
          </Input>
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id='pages.searchTable.updateForm.user.onusLabel'
              defaultMessage= 'Phòng ban'
            />}:
          </div>
          <AutoComplete
            style={{ width: 180 }}
            options={departmentMap}
            allowClear
            showSearch
            onSelect={(value: any, option: any) => {
              handleChangeFilter({ departmentId: option?.key })
            }}
            onClear={() => handleChangeFilter({ departmentId: undefined })}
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
            style={{ width: 170 }}
            options={userMap}
            allowClear
            showSearch
            onSelect={(value: any, option: any) => {
              handleChangeFilter({ pmUsername: option?.key })
            }}
            onClear={() => handleChangeFilter({ pmUsername: undefined })}
            filterOption={true}
          />
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.project.createUpdateForm.selectCustomerLable"
              defaultMessage="Khách hàng"
            />}:
          </div>
          <Input
            allowClear
            onChange={(event) =>
              handleChangeFilter({ customer: event?.target?.value }
              )}
            style={{ width: 170 }}>
          </Input>
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.project.statusLabel"
              defaultMessage="Trạng thái"
            />}:
          </div>
          <Select
            style={{ width: 170 }}
            options={statusMap}
            allowClear
            onChange={(value, option) => {
              handleChangeFilter({ status: option?.key })
            }}
            defaultValue={projectStatus.IN_PROGRESS}
          />
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.project.timeFilter"
              defaultMessage="Thời gian"
            />}:
          </div>
          <DatePicker
            style={{ width: 170 }}
            picker={'month'}
            format={DATE_FORMAT_MONTH}
            onChange={(e) => {
              const value = moment(e).format(DATE_FORMAT_MONTH)
              handleChangeFilter({ timeFilter: value !== 'Invalid date' ? value : undefined })
            }
            }
          />
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.project.createUpdateForm.selectContractProjectLabel"
              defaultMessage="Hợp đồng dự án"
            />}:
          </div>
          <Select
            style={{ width: 170 }}
            options={contractMap}
            allowClear
            onChange={(value, option) => {
              handleChangeFilter({ contract: option?.key })
            }}
          />
        </Col>
      </Row>
    </Row>
  );
};

export default FilterBar;