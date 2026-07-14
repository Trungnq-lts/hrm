import { useIntl } from "umi";
type PagingTotalProps ={
    rangeStart:number;
    rangeEnd:number;
    total:number;
}
const PagingTotal = ({rangeEnd,rangeStart,total}:PagingTotalProps) =>{
    const intl = useIntl();
    const showing = () => {
        return intl.formatMessage(
          {
            id: 'pages.table.pagination',
            defaultMessage: 'Hiển thị {rangeStart} - {rangeEnd} trên {total} bản ghi',
          },
          {
            rangeStart: rangeStart,
            rangeEnd: rangeEnd,
            total: total,
          },
        );
      };
    return (
        <div>{showing()}</div>
    )
}
export default PagingTotal