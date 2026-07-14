import React, { useState } from 'react';
import { Pie } from '@ant-design/plots';
import { PageContainer } from '@ant-design/pro-layout';
import { Col, Form, Row } from 'antd';
import ProForm, { ProFormDatePicker, ProFormSelect } from '@ant-design/pro-form';
import { useIntl } from 'umi';
import { allocateBill } from '@/services/lotus/allocations';
import { listDepartment } from '@/services/lotus/departments';
import BtnExport from './ExportToExcel';
import moment from 'moment';

const AllocationReport: React.FC = () => {

  const intl = useIntl();
  const [form] = Form.useForm();
  const [dataBill, setDataBill] = useState<{ type: string, value: any }[]>([]);
  const [dataAllocate, setDataAllocate] = useState<{ type: string, value: any }[]>([]);
  const [date, setDate] = useState(moment().format('YYYY-MM'));

  const fetchDepartment = () => {
    let rs: any = [];
    const department = listDepartment();
    const promise = Promise.resolve(department);
    promise.then((data: any) => {
      const res: any = data?.data;
      for (const r of res) {
        rs.push({ label: `${r?.name} ( ${r?.company?.name} )` || '', value: r?.id || '' });
      }
    }).catch(error => { console.log(error); });
    return rs;
  };

  const onFinish = async (fields: any) => {    
    try {
      setDate(fields?.monthYear)
      const res = await allocateBill(fields);
      let dataBillable = [
        { type: 'Billable', value: res?.allocateBill },
        { type: 'UnBillable', value: res?.allocateUnBill }
      ]
      let dataAllocate = [
        { type: 'Allocate', value: parseFloat((res?.allocateEMP + res?.allocateCON)) },
        { type: 'UnAllocate', value: res?.unAllocate }
      ]
      setDataBill(dataBillable);
      setDataAllocate(dataAllocate);
      return true;
    } catch (error) {
      return false;
    }
  };

  return (
    <PageContainer >
      <Row>
        <ProForm
          style={{ margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignContent: 'center'}}
          form={form}
          onFinish={async (v: Record<string, any>) => {
            onFinish(v);
          }}
          submitter= {{
            submitButtonProps: {
              style: {
                position: 'relative',
                bottom: '13px'
              }
            },
            resetButtonProps: {
              style: {
                position: 'relative',
                bottom: '13px'
              }
            }
          }}
        >
          <Row gutter={{ sm: 40 }}>
            <Col span={10}>
              <ProFormDatePicker
                name='monthYear'
                label={intl.formatMessage({ id: 'pages.report.createUpdateForm.month', defaultMessage: 'Tháng', })}
                fieldProps={{
                  picker: 'month',
                  format: 'yyyy-MM'
                }}
              />
            </Col>
            <Col span={10}>
              <ProFormSelect
                width={200}
                name='departmentId'
                label={intl.formatMessage({ id: 'pages.report.createUpdateForm.department', defaultMessage: 'Phòng ban' })}
                debounceTime={500}
                request={() => { return fetchDepartment() }}
              />
            </Col>
            <Col>
              <BtnExport date={date} text='Export' />
            </Col>
          </Row>
        </ProForm>
      </Row>
      <Row>
        <Col span={12}>
          <Pie {...
            {
              data: (dataBill && dataBill.length > 0) ? dataBill : [{ type: 'Billable', value: 0 }, { type: 'UnBillable', value: 0 }],
              autoFit: true,
              appendPadding: 10,
              angleField: 'value',
              colorField: 'type',
              color: ({ type }) => {
                if (type === 'Billable') {
                  return '#40a9ff';
                }
                return '#ffec3d';
              },
              radius: 0.8,
              label: {
                type: 'spider',
                labelHeight: 28,
                content: '{name}\n{percentage}',
              },
              interactions: [
                {
                  type: 'element-active',
                },
              ],
              legend: {
                itemHeight: 20,
                position: 'left',
              }
            }
          } />
        </Col>
        <Col span={12}>
          <Pie {...
            {
              data: (dataAllocate && dataAllocate.length > 0) ? dataAllocate : [{ type: 'Allocate', value: 0 }, { type: 'UnAllocate', value: 0 }],
              autoFit: true,
              appendPadding: 10,
              angleField: 'value',
              colorField: 'type',
              color: ({ type }) => {
                if (type === 'Allocate') {
                  return '#73d13d';
                }
                return '#ff4d4f';
              },
              radius: 0.8,
              label: {
                type: 'spider',
                labelHeight: 28,
                content: '{name}\n{percentage}',
              },
              interactions: [
                {
                  type: 'element-active',
                },
              ],
              legend: {
                itemHeight: 20,
                position: 'left',
              }
            }
          } />
        </Col>
      </Row>

    </PageContainer>
  )


};

export default AllocationReport;
