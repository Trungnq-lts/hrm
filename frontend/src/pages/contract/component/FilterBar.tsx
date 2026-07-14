import { Col, Row, Select } from "antd";
import { FormattedMessage } from "umi";
import styles from '../index.less';
interface FilterBarProps {
  handleChangeFilter: (value: API.Contract) => void;
  contracts: API.Contract[];
}

const FilterBar = ({
  handleChangeFilter,
  contracts,
}: FilterBarProps) => {

  const contractName = new Array();
  if (contracts && contracts.length > 0) {
    for (const v of contracts) {
      const contract = contractName.filter((value) => {
        const name = v?.name || ''
        return value?.value.toLocaleLowerCase().trim() == name.toLocaleLowerCase().trim()
      });
      if (contract.length == 0)
        contractName.push({
          key: `${v?.name}`,
          value: `${v?.name}`,
        });
    }
  }

  const contractCode = new Array();
  if (contracts && contracts.length > 0) {
    for (const v of contracts) {
      const contract = contractCode.filter((value) => {
        const code = v?.code || ''
        return value?.value.toLocaleLowerCase().trim() == code.toLocaleLowerCase().trim()
      });
      if (contract.length == 0)
        contractCode.push({
          key: `${v?.code}`,
          value: `${v?.code}`,
        });
    }
  }

  return (
    <Row className={styles.rowContainer}>
      <Row className={styles.oneRow}>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.contract.table.code"
              defaultMessage="Mã số"
            />}:
          </div>
          <Select
            style={{ minWidth: 200 }}
            options={contractCode}
            allowClear
            showSearch
            onChange={(value) => {
              handleChangeFilter({ code: value?.trim().toLocaleLowerCase() || '' })
            }}
          />
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.contract.table.name"
              defaultMessage="Tên hợp đồng"
            />}:
          </div>
          <Select
            style={{ minWidth: 200 }}
            options={contractName}
            allowClear
            showSearch
            onChange={(value) => {
              handleChangeFilter({ name: value?.trim() || '' })
            }}
          />
        </Col>
      </Row>
    </Row>
  );
};

export default FilterBar;