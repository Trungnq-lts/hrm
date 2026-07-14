import {Alert, List, message, Modal} from 'antd';
import moment from 'moment';
import {Collapse} from 'antd';

const {Panel} = Collapse;
export type Error = {
  data: ErrorData;
};
type ErrorData = {
  data: ErrorItem[];
  msg: string;
};
type ErrorItem = {
  date: string;
  effort: number;
};

export const handleErrorAllocationOverlap = (
  error: Error,
  onCancel: () => void,
  isCreate: boolean,
  intl: any,
) => {
  if (error && error?.data && error?.data?.data && error?.data?.data.length >= 1) {
    const years: number[] = [];
    const months: number[] = [];
    error.data.data.forEach(e => {
      const date = moment(e?.date);
      if (!years.includes(date.year())) years.push(date.year());
      if (!months.includes(date.month() + 1)) months.push(date.month() + 1);
    });

    Modal.confirm({
      title: (
        <div>
          <Alert
            message={intl.formatMessage({
              id: 'pages.project.allocation.EffortError',
              defaultMessage: 'Tổng effort của người này đã vượt quá 1, vui lòng thử lại!',
            })}
            description={
              <>
                <Collapse bordered={false}>
                  {years.map(year => (
                    <Panel header={year} key={year}>
                      {months.map(month => {
                        return (
                          <Collapse key={month} bordered={false}>
                            <Panel header={month} key={month}>
                              <List
                                dataSource={error?.data?.data.filter(e=>moment(e.date).year() == year && moment(e.date).month()+1==month)}
                                style={{maxHeight: 300, overflowY: 'scroll'}}
                                renderItem={item => (
                                  <List.Item>
                                    {intl.formatMessage(
                                      {
                                        id: 'pages.project.allocation.listEffortError',
                                        defaultMessage: 'Ngày: {date} tổng effort: {totalEffort}',
                                      },
                                      {
                                        date: moment(item?.date).format('DD-MM-YYYY'),
                                        totalEffort: item?.effort,
                                      },
                                    )}
                                  </List.Item>
                                )}
                              />
                            </Panel>
                          </Collapse>
                        );
                      })}
                    </Panel>
                  ))}
                </Collapse>
              </>
            }
            type="error"
            showIcon
          />
        </div>
      ),
      width: 800,
      icon: false,
      centered:true,
      onCancel: () => onCancel(),
    });
  } else if (error?.data && error?.data?.data && error?.data?.data.length == 0) {
    message.error(
      intl.formatMessage({
        id: `error.${error?.data.msg}`,
        defaultMessage: error.data.msg,
      }),
    );
  } else {
    isCreate
      ? message.error(
          intl.formatMessage({
            id: 'pages.project.allocation.addError',
            defaultMessage: 'Thêm allocation thất bại, vui lòng thử lại!!',
          }),
        )
      : message.error(
          intl.formatMessage({
            id: 'pages.project.allocation.updateError',
            defaultMessage: 'Sửa allocation thất bại, vui lòng thử lại!!!',
          }),
        );
  }
};
