import { Col, DatePicker, Row, Select } from "antd";
import { ValueFilter } from "..";
import { FormattedMessage } from "umi";
import { Option } from "antd/lib/mentions";
import { HolidaySelect } from "@/consts/holiday";

interface FilterBarProps {
  setValueFilter: React.Dispatch<React.SetStateAction<ValueFilter>>;
  valueFilter: ValueFilter;
}

export const FilterBar = ({ setValueFilter, valueFilter }: FilterBarProps) => {

  return (
    <Row
      gutter={[{ sm: 20 }, { sm: 10 }]}
      style={{
        padding: '10px',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        alignItems: 'flex-end',
      }}>
      <Row
        gutter={[{ sm: 20 }, { sm: 10 }]}
        style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', margin: 0 }}>
        <Col>
          {<FormattedMessage
            id="pages.common.month"
            defaultMessage="Tháng "
          />}:
          <DatePicker
            defaultValue={valueFilter.period}
            picker={'month'}
            style={{ marginLeft: '20px' }}
            onChange={(value) => setValueFilter({ ...valueFilter, period: value ? value : undefined })}
          />
        </Col>
        <Col style={{ marginLeft: '20px' }}>
          {<FormattedMessage id="pages.searchTable.updateForm.holiday.typeLabel" defaultMessage="Kiểu nghỉ lễ " />}:
          <Select
            value={valueFilter.holiday}
            style={{ marginLeft: '20px', minWidth: 230 }}
            onChange={(value) => {
              setValueFilter({ ...valueFilter, holiday: value })
            }}
          >
            <Option value={'ALL'}>All</Option>
            {HolidaySelect.map((h) => (
              <Option key={h.label} value={h.value}>
                {h.label}
              </Option>
            ))}
          </Select>
        </Col>
      </Row>
    </Row>
  );
};

export default FilterBar;
