import { getListDepartment } from "@/services/lotus/departments"
import { ProFormSelect } from "@ant-design/pro-form"
import { Rule } from "antd/lib/form"
import { useEffect, useState } from "react"

interface Props {
    onChange?: (value: string) => void,
    label?: React.ReactNode,
    name?: string,
    rules?: Rule[],
    disable?: boolean
}
const SelectDepartment = ({ label, name, onChange, rules, disable }: Props) => {
    const [departments, setDepartments] = useState<API.Department[]>([])
    useEffect(() => {
        getListDepartment().then(data => setDepartments(data?.data || []))
    }, [])
    return (
        <ProFormSelect.SearchSelect
            label={label}
            name={name}
            mode="single"
            options={departments?.sort((item1, item2) => item1?.company?.code?.localeCompare(item2?.company?.code || '') || 0)?.map(department => ({ label: `${department?.company?.code}-${department?.code}`, value: department?.id }))}
            fieldProps={{
                onChange: onChange,
                disabled:disable
            }}
            rules={rules}
        />
    )
}
export default SelectDepartment