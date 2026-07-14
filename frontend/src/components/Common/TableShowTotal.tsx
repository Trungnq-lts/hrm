import { useIntl } from "umi"

interface Props {
    total: number, range: [number, number]
}
export const ShowTotal = ({ total, range }: Props) => {
    const intl = useIntl();
    const [rangeStart, rangeEnd] = range;
    return <div>
        {intl.formatMessage(
            {
                id: 'pages.table.pagination',
                defaultMessage: 'Hiển thị {rangeStart} - {rangeEnd} trên {total} bản ghi'
            },
            {
                rangeStart: rangeStart, rangeEnd: rangeEnd, total: total
            }
        )}
    </div>
}