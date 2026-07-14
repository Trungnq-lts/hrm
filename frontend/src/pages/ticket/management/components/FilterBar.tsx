import { userIdAndName as getListUser } from '@/services/lotus/user';
import { SearchOutlined } from '@ant-design/icons';
import { AutoComplete, Col, Input, Row, Select } from 'antd';
import { useEffect, useState } from 'react';
import { FormattedMessage, useIntl } from 'umi';
import { debounced } from '@/utils/debounced';
import { usingTicketStatus } from '@/consts/ticket-request';
const { Option } = Select;

interface FilterBarProps {
  handleChangeFilter: (value: API.TicketQueryParam) => void;
  valueFilter: API.TicketQueryParam;
}

const FilterBar = ({ valueFilter, handleChangeFilter }: FilterBarProps) => {
  const intl = useIntl();
  const [listUser, setListUser] = useState<API.UserIdAndName[]>([]);
  const [valueUser, setValueUser] = useState('')
  const [valueCode, setValueCode] = useState('')

  const debounceUser = debounced(valueUser, 800)
  const debounceCode = debounced(valueCode, 800)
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
      code: debounceCode || undefined,
      current: 1
    });
  }, [debounceUser, debounceCode])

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
            placeholder={<FormattedMessage id="pages.ticket.management.table.search.placeholder" defaultMessage="Vui lòng chọn" />}
            suffixIcon={<SearchOutlined />}
            allowClear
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
            {<FormattedMessage id="pages.ticket.management.table.code" defaultMessage="Số vé xe" />}:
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
              setValueCode(e.target.value)
            }}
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
            <Option value={usingTicketStatus.USING}>
              <FormattedMessage
                id="pages.ticket.management.status.using"
                defaultMessage="Đang sử dụng"
              />
            </Option>
            <Option value={usingTicketStatus.UNUSED}>
              <FormattedMessage
                id="pages.ticket.management.status.unused"
                defaultMessage="Chưa sử dụng"
              />
            </Option>
            <Option value={usingTicketStatus.DESTROY}>
              <FormattedMessage
                id="pages.ticket.management.status.destroy"
                defaultMessage="Ngừng sử dụng"
              />
            </Option>
          </Select>
        </Col>
      </Row>
    </Row>
  );
};

export default FilterBar;