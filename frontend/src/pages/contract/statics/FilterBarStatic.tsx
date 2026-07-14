import { Col, DatePicker, Input, Row, Select } from "antd";
import { FormattedMessage } from "umi";
import styles from '../index.less';
import moment from "moment";

interface FilterBarProps {
  handleChangeFilter: (value: API.UserQueryParams) => void;
  contracts: API.Contract[];
}

const FilterBarStatic = ({
  handleChangeFilter,
  contracts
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
              id="pages.searchTable.updateForm.user.fullNameLabel"
              defaultMessage="Họ và tên"
            />}:
          </div>
          <Input
            allowClear
            onChange={(value) =>
              handleChangeFilter({ fullname: value?.target?.value || '' }
              )}
            style={{ minWidth: 200, width: 200 }}>
          </Input>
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
              handleChangeFilter({ nameContract: value?.trim().toLocaleLowerCase() || '' })
            }}
          />
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id="pages.contract.table.code"
              defaultMessage="Mã hợp đồng"
            />}:
          </div>
          <Select
            style={{ minWidth: 200 }}
            options={contractCode}
            allowClear
            showSearch
            onChange={(value) => {
              handleChangeFilter({ codeContract: value || '' })
            }}
          />
        </Col>
        <Col className={styles.oneColumn}>
          <div>
            {<FormattedMessage
              id='pages.contract.staticsEndAtContract'
              defaultMessage='Hạn hợp đồng' />}:
          </div>
          <DatePicker
            style={{ minWidth: 200 }}
            picker="date"
            onChange={(e) => {
              handleChangeFilter({ endAtContract: moment(e).format("YYYY-MM-DD") })
            }} />
        </Col>
      </Row>
    </Row>
  );
};

export default FilterBarStatic;