interface Props {
    title: string;
    value: number
}
const TotalItem = ({ title, value }: Props) => {
    return (
        <div style={{ padding: '8px 14px', background: '#eeee', borderRadius: 5 }}>
            <h3 style={{ margin: 0 }}>{title}: {value}</h3>
        </div>


    )
}
export default TotalItem