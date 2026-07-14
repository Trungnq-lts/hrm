import { DATE_FORMAT } from "@/consts/report"
import { Col, Row } from "antd"
import moment from "moment"

interface NewsItemProps {
    news: API.News
}

const NewsItem = ({ news }: NewsItemProps) => {
    return (
        <Row gutter={{ sm:10 }}>
            <Col>
                <img style={{ width: 150, height: 100, objectFit: 'cover' }} src={news.thumbnailImage} alt="thumbnail" />
            </Col>
            <Col>
                <h3>{news.title}</h3>
                <p>{news.author}</p>
                <i>{moment(news.createdAt).format(DATE_FORMAT)}</i>
            </Col>
        </Row>
    )
}
export default NewsItem