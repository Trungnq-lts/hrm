import { Col, Input, Row } from "antd";
import { FormattedMessage } from "umi";
import styles from './create.module.less';
interface FilterBarProps {
  handleChangeFilter: (value: API.RoleQueryParams) => void;
}

const FilterBar = ({
  handleChangeFilter,
}: FilterBarProps) => {

  return (
    <Row className={styles.rowContainer}>
      <Row className={styles.oneRow}>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.role.nameLabel" defaultMessage="Name"
            />}:
          </div>
          <Input
            style={{ minWidth: 150 }}
            allowClear
            onChange={(event) => {
              handleChangeFilter({ name: event?.target?.value.trim() || '' })
            }}
          />
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.role.codeLabel" defaultMessage="Code"
            />}:
          </div>
          <Input
            style={{ minWidth: 150 }}
            allowClear
            onChange={(event) => {
              handleChangeFilter({ slug: event?.target?.value.trim() || '' })
            }}
          />
        </Col>
      </Row>
    </Row>
  );
};

export default FilterBar;