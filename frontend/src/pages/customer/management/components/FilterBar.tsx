import { Col, Input, Row, Select } from "antd";
import { FormattedMessage } from "umi";
import styles from '../customer.less';

interface FilterBarProps {
  handleChangeFilter: (value: API.CustomerQueryParams) => void;
  markets: API.MarketListItem[];
}

const FilterBar = ({
  handleChangeFilter,
  markets,
}: FilterBarProps) => {

  const marketMap: any[] = [];
  if (markets.length > 0)
    for (const market of markets) {
      marketMap.push({ value: `${market?.code}`, key: `${market?.id}` });
    }

  return (
    <Row className={styles.rowContainer}>
      <Row className={styles.oneRow}>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.customer.nameLabel"
              defaultMessage="Tên khách hàng"
            />}:
          </div>
          <Input
            allowClear
            onChange={(value) =>
              handleChangeFilter({ name: value?.target?.value }
              )}
            style={{ width: 200 }}>
          </Input>
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.customer.companyLabel"
              defaultMessage="Công ty"
            />}:
          </div>
          <Input
            allowClear
            onChange={(value) =>
              handleChangeFilter({ company: value?.target?.value }
              )}
            style={{ width: 200 }}>
          </Input>
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.customer.codeLabel"
              defaultMessage="Code"
            />}:
          </div>
          <Input
            allowClear
            onChange={(value) =>
              handleChangeFilter({ code: value?.target?.value }
              )}
            style={{ width: 200 }}>
          </Input>
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.searchTable.updateForm.customer.market"
              defaultMessage="Thị trường"
            />}:
          </div>
          <Select
            style={{ width: 200 }}
            options={marketMap}
            allowClear
            onChange={(value, option) => {
              handleChangeFilter({ marketId: option?.key })
            }}
          />
        </Col>
      </Row>
    </Row>
  );
};

export default FilterBar;