import { userIdAndName as getListUser } from '@/services/lotus/user';
import { SearchOutlined } from '@ant-design/icons';
import { AutoComplete, Col, Input, Row, Select } from 'antd';
import { useEffect, useState } from 'react';
import { FormattedMessage, useIntl } from 'umi';
import { requestTicketStatus } from '@/consts/ticket-request';
import { debounced } from '@/utils/debounced';
const { Option } = Select;

interface FilterBarProps {
  handleChangeFilter: (value: API.RequestTicketQueryParams) => void;
  valueFilter: API.RequestTicketQueryParams;
}

const FilterBar = ({ valueFilter, handleChangeFilter }: FilterBarProps) => {
  const intl = useIntl();
  //data get from server
  const [listUser, setListUser] = useState<API.UserIdAndName[]>([]);
  const [valueUser, setValueUser] = useState('')
  const [licensePlate, setValueLicensePlate] = useState('')

  const debounceUser = debounced(valueUser, 800)
  const debounceLicensePlate = debounced(licensePlate, 800)
  useEffect(() => {
    Promise.all([
      getListUser()
    ])
      .then((values) => {
        const [
          dataUser
        ] = values;
        setListUser(dataUser || [])
      })
      .catch((err) => console.log(err));
  }, []);

  useEffect(() => {
    handleChangeFilter({
      username: debounceUser || undefined,
      licensePlates: debounceLicensePlate || undefined,
      current: 1
    });
  }, [debounceUser, debounceLicensePlate])

  const listLabelUser = () => {
    let rs: any = [];
    const res: any = listUser;
    if (res && res.length > 0) {
      for (const r of res) {
        rs.push({ label: r?.username || '', value: r?.username || 0 });
      }
    }
    return rs;
  };

  return (
    <Row
      gutter={[{ sm: 20 }, { sm: 10 }]}
      style={{
        marginBottom: '10px',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        alignItems: 'flex-end',
      }}>
      <Row
        gutter={[{ sm: 20 }, { sm: 10 }]}
        style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', marginLeft: '0px' }}>
        <Col>
          <div style={{ marginRight: 5 }}>
            {<FormattedMessage id="pages.ticket.management.table.user" defaultMessage="Tên đăng nhập" />}:
          </div>
          <AutoComplete
            style={{ minWidth: 200 }}
            showSearch
            allowClear
            placeholder={<FormattedMessage id="pages.ticket.management.table.search.placeholder" defaultMessage="Vui lòng chọn" />}
            suffixIcon={<SearchOutlined />}
            onSearch={(e) => {
              handleChangeFilter({ username: e || undefined, current: 1 });
            }}
            onChange={(e) => {
              setValueUser(e)
            }}
            filterOption={(input, option) =>
              (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
            }
            options={listLabelUser()}
          />
        </Col>
        <Col>
          <div style={{ marginRight: 5 }}>
            {<FormattedMessage id="pages.ticket.provide.status" defaultMessage="Trạng thái" />}:
          </div>
          <Select
            value={valueFilter.status}
            onChange={(value) => handleChangeFilter({ status: value, current: 1 })}
            style={{ minWidth: 150 }}>
            <Option value={''}>
              All
            </Option>
            <Option value={requestTicketStatus.PENDING}>
              <FormattedMessage
                id="pages.ticket.provide.status.pending"
                defaultMessage="Pending"
              />
            </Option>
            <Option value={requestTicketStatus.APPROVED}>
              <FormattedMessage
                id="pages.ticket.provide.status.approve"
                defaultMessage="Approve"
              />
            </Option>
            <Option value={requestTicketStatus.REJECTED}>
              <FormattedMessage
                id="pages.ticket.provide.status.reject"
                defaultMessage="Reject"
              />
            </Option>
          </Select>
        </Col>
        <Col>
          <div style={{ marginRight: 5 }}>
            {<FormattedMessage id="pages.ticket.management.table.licensePlates" defaultMessage="Biển số xe" />}:
          </div>
          <Input
            allowClear
            style={{ minWidth: 200 }}
            placeholder={intl.formatMessage({
              id: 'pages.ticket.management.table.search.placeholder',
              defaultMessage: 'Vui lòng chọn',
            })}
            suffix={<SearchOutlined />}
            onChange={(e) => {
              setValueLicensePlate(e.target.value)
            }}
          />
        </Col>
      </Row>
    </Row>
  );
};

export default FilterBar;