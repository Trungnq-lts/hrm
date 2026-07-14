import React from 'react';
import { ModalForm } from '@ant-design/pro-form';
import { Button } from 'antd';
import moment from 'moment';

export type ApproveFormProps = {
    values?: any;
};

const ModalShowListError: React.FC<ApproveFormProps> = ({
    values,
}) => {
    return (
        <ModalForm
            title="Show more"
            trigger={<Button type="link" style={{ width: 50, height: 30 }}>Show more</Button>}
            submitter={false}
            width={400}
            style={{ overflowY: 'scroll', maxHeight: 400 }}
        >
            {
                values && values.length > 0 && values.map((v: any) => {
                    return <div
                        key={v?.id}
                        style={{ padding: 10 }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <p>Time: {moment(v?.time).format('DD-MM-yyyy HH:mm:ss')}</p>
                            <p>Type: {v?.type}</p>
                        </div>
                    </div>
                })
            }
            
        </ModalForm>
    );
};

export default ModalShowListError;