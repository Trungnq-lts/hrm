import React from 'react';
import { ModalForm } from '@ant-design/pro-form';
import { Button } from 'antd';
import { FormattedMessage, Link } from 'umi';
import { ROUTES } from '@/consts/route';
import { CaretDownOutlined } from '@ant-design/icons';

export type ApproveFormProps = {
    values?: any;
};

const ModalShowListError: React.FC<ApproveFormProps> = ({
    values,
}) => {
    return (
        <ModalForm
            title="Cảnh báo cập nhật hợp đồng"
            trigger={<Button icon={<CaretDownOutlined />} type="link"> <FormattedMessage id="pages.user.list.showMore" /></Button>}
            submitter={false}
            width={600}
            style={{overflowY: 'scroll', maxHeight: 550}}
        >
            {
                values && values.length > 0 && values.map((v: any) => {
                    return <div
                        key={v?.id}
                        style={{ padding: 10 }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <p>Username: <Link to={`${ROUTES.USER_DETAIL}${v?.id}`}>{v?.username}</Link></p>
                            <p>{v?.alert}</p>
                        </div>
                    </div>
                })
            }
        </ModalForm>
    );
};

export default ModalShowListError;
