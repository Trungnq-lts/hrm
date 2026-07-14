import { getCompany } from "@/services/lotus/company"
import { ProFormSelect } from "@ant-design/pro-form"
import { Rule } from "antd/lib/form"
import { useEffect, useState } from "react"

interface Props {
    onChange?: (value: string) => void,
    label?: React.ReactNode,
    name?: string,
    rules?: Rule[],
    disable: boolean
}
const SelectCompany = ({ label, name, onChange, rules, disable }: Props) => {
    const [companies, setCompanies] = useState<API.Company[]>([])
    useEffect(() => {
        getCompany().then(data => setCompanies(data?.data || []))
    }, [])
    return (
        <ProFormSelect
            label={label}
            name={name}
            options={companies?.map(company => ({ label: company?.name, value: company?.id }))}
            fieldProps={{
                onChange: onChange,
                disabled: disable
            }}
            rules={rules}
        />
    )
}
export default SelectCompany