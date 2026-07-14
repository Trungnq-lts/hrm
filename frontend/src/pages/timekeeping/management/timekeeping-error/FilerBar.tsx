import { AutoComplete, Col, DatePicker, Input, Row, Select } from "antd";
import { FormattedMessage, useIntl } from "umi";
import styles from './index.less';
import moment from "moment";
import { DATE_FORMAT_MONTH } from "@/utils/format";
import { TimekeepingErrorStatusSelect, TimekeepingErrorTypeSelect } from "@/consts/timekeeping-error";

interface FilterBarProps {
  checkAccess: ACCESS.Check;
  handleChangeFilter: (value: API.TimekeepingErrorQueryParams) => void;
  currentUser: API.CurrentUser | undefined;
  departments:  API.Department[];
}

const FilterBar = ({
  checkAccess,
  handleChangeFilter,
  currentUser,
  departments,
}: FilterBarProps) => {

  const intl = useIntl();

  const isManager = checkAccess?.confirmTimekeepingErrorManagement && !checkAccess?.updateAllReasonTimekeepingError;
  const isAdmin = checkAccess?.updateAllReasonTimekeepingError;

  const errorTimeKeepingTypeSelect: any[] =[];
  for (const item of TimekeepingErrorTypeSelect) {
    errorTimeKeepingTypeSelect.push({ value: item?.text, key: item?.value })
  }

  const getStatusText = (status: string) => {
    return intl.formatMessage({ id: `pages.searchTable.timekeeping.status.${status}`, defaultMessage: status })
  }
  const errorTimeKeepingStatusSelect: any[] =[];
  for (const item of TimekeepingErrorStatusSelect) {
    errorTimeKeepingStatusSelect.push({ value: getStatusText(item?.text), key: item?.value })
  }

  const departmentMap: any[] =[];
  if (departments && departments.length > 0) {
    for (const v of departments) {
      departmentMap.push({ value: `${v?.code} (${v?.company?.code})`, key: v?.id });
    }
  }

  return (
    <Row className={styles.rowContainer}>
      <Row className={styles.oneRow}>
        <Col className={styles.oneColumn} style={{ display: !(isManager || isAdmin) ? 'none' : 'block'}}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.timekeeping.account"
              defaultMessage="Tên đăng nhập"
            />}:
          </div>
          <Input 
            allowClear
            onChange={(event) =>
              handleChangeFilter({ username: event?.target?.value }
              )}
            style={{ width: 170 }}>
          </Input>
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.timekeeping.errorType"
              defaultMessage="Loại lỗi"
            />}:
          </div>
          <Select
            allowClear
            options={errorTimeKeepingTypeSelect}
            onChange={(value, option) =>
              handleChangeFilter({ type: option?.key }
              )}
            style={{ width: 230 }}>
          </Select>
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.timekeeping.time"
              defaultMessage="Thời gian"
            />}:
          </div>
          <DatePicker
            picker={'month'}
            format={DATE_FORMAT_MONTH}
            onChange={(e) => {
              const value = moment(e).format(DATE_FORMAT_MONTH)
              handleChangeFilter({ time: value !== 'Invalid date' ? value : undefined })
            }}
            defaultValue={moment(new Date(), DATE_FORMAT_MONTH)}
          />
        </Col>
        <Col className={styles.oneColumn} style={{ display: !isAdmin ? 'none' : 'block'}}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.timekeeping.manager"
              defaultMessage="Manager"
            />}:
          </div>
          <Input 
            allowClear
            onChange={(event) =>
              handleChangeFilter({ manager: event?.target?.value }
              )}
            style={{ width: 200 }}>
          </Input>
        </Col>
        <Col className={styles.oneColumn} style={{ display: !isAdmin ? 'none' : 'block'}}>
          <div>
            {<FormattedMessage
              id='pages.searchTable.updateForm.user.onusLabel'
              defaultMessage='Phòng ban'
            />}:
          </div>
          <AutoComplete
            allowClear
            options={departmentMap}
            style={{ width: 200 }}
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
              id="pages.searchTable.timekeeping.leaderConfirm"
              defaultMessage="Leader Confirm"
            />}:
          </div>
          <Select
            allowClear
            options={errorTimeKeepingStatusSelect}
            onChange={(value, option) =>
              handleChangeFilter({ leaderConfirm: option?.key }
              )}
            style={{ width: 200 }}>
          </Select>
        </Col>
      </Row>
    </Row>
  );
};

export default FilterBar;