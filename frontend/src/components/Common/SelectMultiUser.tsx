import { userIdAndName } from "@/services/lotus/user";
import { ProFormSelect } from "@ant-design/pro-form";
import { Rule } from "antd/lib/form";
import React, { useEffect, useState } from "react";
interface Props {
    onChange?: (value: string) => void,
    label?: React.ReactNode,
    name?: string,
    rules?: Rule[],
    disable?: boolean
}
const SelectMultiplelUser = ({ onChange, label, name, rules, disable }: Props) => {
    const [users, setUser] = useState<API.UserIdAndName[]>([]);
    useEffect(() => {
        userIdAndName().then(data => setUser(data))
    }, [])
    return (
        <ProFormSelect.SearchSelect
            label={label}
            mode="multiple"
            name={name}
            options={users?.map(user => ({ label: user?.username, value: user?.id }))}
            fieldProps={{
                onChange: onChange,
                disabled: disable
            }}
            rules={rules}
        />
    )
}

export default SelectMultiplelUser