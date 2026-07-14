import { ApprovedImageType, NewsStatus } from "@/consts/news"
import { data } from "@/pages/allocation/unallocation/component/fakeData"
import { postNews, updateNews } from "@/services/lotus/news"
import { uploadPlugin } from "@/utils/ckediterPlugin"
import { formItemRule } from "@/utils/rules"
import { ProFormUploadButton } from "@ant-design/pro-components"
import ProForm, { ProFormDatePicker, ProFormText } from "@ant-design/pro-form"
import ClassicEditor from '@ckeditor/ckeditor5-build-classic'
import { CKEditor } from '@ckeditor/ckeditor5-react'
import { Button, Col, message, Modal, Row } from "antd"
import { UploadFile } from "antd/es/upload/interface"
import { useEffect, useMemo, useState } from "react"
import { FormattedMessage, useIntl } from "umi"
import './styles.css'

interface CreateUpdateModalFormProps {
    isVisible: boolean,
    setIsVisible: React.Dispatch<React.SetStateAction<boolean>>,
    news?: API.News
    handleCreateUpdateSuccess: () => void,
    isReadOnly?: boolean
}

const CreateUpdateModalForm = ({ isVisible, setIsVisible, news, handleCreateUpdateSuccess, isReadOnly }: CreateUpdateModalFormProps) => {
    const intl = useIntl()
    const [formCreateUpdate] = ProForm.useForm()
    const [content, setContent] = useState('');
    const [status, setStatus] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (news) {
            const detailImageFileList = [
                {
                    uid: '-1',
                    name: 'image.jpg',
                    status: 'done',
                    url: news?.detailImage,
                    type: 'image/jpg',
                    thumbUrl: news?.detailImage
                },
            ]
            const thumbnailImageList = [
                {
                    uid: '-1',
                    name: 'image.jpg',
                    status: 'done',
                    type: 'image/jpg',
                    url: news?.thumbnailImage,
                    thumbUrl: news?.thumbnailImage
                },
            ]
            formCreateUpdate.setFieldsValue({ ...news, detailImage: detailImageFileList, thumbnailImage: thumbnailImageList })
        }
    }, [news])

    const title = useMemo(() => {
        if (!news) {
            return intl.formatMessage({ id: 'pages.news.form.addTitle', defaultMessage: '' })
        }
        if(isReadOnly){
            return intl.formatMessage({ id: 'pages.news.form.detail', defaultMessage: '' })
        }
        return intl.formatMessage({ id: 'pages.news.form.updateTitle', defaultMessage: '' })
    }, [news])

    const handleValidateFileType = (file: UploadFile) => {
        if (!ApprovedImageType.includes(file?.type || '')) {
            message.error(intl.formatMessage({
                id: 'pages.news.form.notSupport',
                defaultMessage: 'Xin vui lòng thử lại!'
            }));
            return null;
        }
        if (file.size && +file.size > 4000000) {
            message.error(intl.formatMessage({
                id: 'pages.news.form.imageMaxSize',
                defaultMessage: 'Xin vui lòng thử lại!'
            }));
            return null;
        }
        return file?.thumbUrl;
    }
    const handleSubmitForm = (values: API.PostNewsForm) => {
        values.content = content;
        setLoading(true)
        const detailImageUrl = handleValidateFileType(values.detailImage?.[0]);
        if (!detailImageUrl) {
            return;
        }
        const thumbnailImageUrl = handleValidateFileType(values.thumbnailImage?.[0]);
        if (!thumbnailImageUrl) {
            return;
        }
        if (!news) {
            const rq = { ...values, detailImage: detailImageUrl, thumbnailImage: thumbnailImageUrl, content, status }
            postNews(rq).then(data => {
                formCreateUpdate.resetFields();
                setIsVisible(false);
                message.success(
                    intl.formatMessage({
                        id: 'component.message.addedSuccessfully',
                        defaultMessage: 'Thêm mới thành công!'
                    })
                );
                handleCreateUpdateSuccess();
            }).catch((error) => {
                console.log(error);
                message.error(
                    intl.formatMessage({
                        id: 'component.message.addedError',
                        defaultMessage: 'Thêm mới bị lỗi. Xin thử lại!'
                    })
                );
            }).finally(() => setLoading(false))
        }
        else {
            const rq = { ...values, detailImage: detailImageUrl, thumbnailImage: thumbnailImageUrl, content, status }
            updateNews(news.id || '', rq).then(data => {
                formCreateUpdate.resetFields();
                setIsVisible(false);
                message.success(
                    intl.formatMessage({
                        id: 'component.message.updateSuccessfully',
                        defaultMessage: 'Cập nhật thành công!'
                    })
                );
                handleCreateUpdateSuccess();
            }).catch(() => {
                message.error(
                    intl.formatMessage({
                        id: 'component.message.aupdateError',
                        defaultMessage: 'Cập nhật bị lỗi. Xin thử lại!'
                    })
                );
            }).finally(() => setLoading(false))
        }
    }

    const ModalFooter = () => {
        return (
            <div>
                <Button
                    onClick={() => {
                        setStatus(NewsStatus.PUBLISH)
                        formCreateUpdate.submit();
                    }}
                    type="primary">
                    <FormattedMessage id={"pages.news.form.publish"} defaultMessage="Đăng bài" />
                </Button>
                <Button
                    onClick={() => {
                        setStatus(NewsStatus.DRAFT)
                        formCreateUpdate.submit();
                    }}
                    type="primary"
                >
                    <FormattedMessage id={"pages.news.form.saveDraft"} defaultMessage="Lưu nháp" />
                </Button>

                <Button
                    onClick={() => {
                        setIsVisible(false);
                        formCreateUpdate.resetFields()
                    }}
                >
                    <FormattedMessage id={"pages.addrequest.detail.onCancel"} defaultMessage="Hủy" />
                </Button>
            </div>
        )
    }

    return (

        <Modal
            width={700}
            title={title}
            visible={isVisible}
            centered
            footer={isReadOnly ?
                <div>  <Button
                    onClick={() => {
                        setIsVisible(false);
                        formCreateUpdate.resetFields()
                    }}
                >
                    <FormattedMessage id={"pages.addrequest.detail.onCancel"} defaultMessage="Hủy" />
                </Button>
                </div> : <ModalFooter />}
            onCancel={() => { setIsVisible(false); formCreateUpdate?.resetFields() }}
            confirmLoading={loading}
            bodyStyle={{ overflowY: 'scroll', height: 700 }}
        >
            <ProForm form={formCreateUpdate} submitter={false} autoFocusFirstInput onFinish={async (values: API.PostNewsForm) => {
                handleSubmitForm(values)

            }} >
                <ProFormText
                    label={<FormattedMessage id={"pages.news.form.title"} defaultMessage={'Tiêu đề'} />}
                    name={'title'}
                    rules={[formItemRule.require(intl), formItemRule.notEmpty(intl), formItemRule.maxLength(intl, 100)]}
                />

                <Row gutter={{ sm: 20 }}>
                    <Col span={12}>
                        <ProFormDatePicker
                            label={<FormattedMessage id={"pages.news.table.displayStartDate"} defaultMessage={'Ngày bắt đầu hiển thị'} />}
                            name="displayStartDate"
                            rules={[formItemRule.require(intl)]}
                            fieldProps={{ style: { display: 'block' } }}
                        />
                    </Col>
                    <Col span={12}>
                        <ProFormDatePicker
                            label={<FormattedMessage id={"pages.news.table.displayEndDate"} defaultMessage={'Ngày bắt đầu hiển thị'} />}
                            name="displayEndDate"
                            proFieldProps={{}}
                            rules={[formItemRule.require(intl)]}
                            fieldProps={{ style: { display: 'block' } }}
                        />
                    </Col>
                </Row>

                <Row gutter={{ sm: 20 }}>
                    <Col span={12}>
                        <ProFormUploadButton
                            label={<FormattedMessage id={"pages.news.form.thumbnailImage"} defaultMessage={'Ảnh tiêu đề'} />}
                            title="upload"
                            name="thumbnailImage"
                            max={1}
                            fieldProps={{
                                multiple: false,
                                name: 'file',
                                listType: 'picture-card',
                                onPreview: () => { },

                            }}
                            rules={[formItemRule.require(intl)]}
                            accept={ApprovedImageType.join(",")}
                        />
                    </Col>
                    <Col span={12}>
                        <ProFormUploadButton
                            title="upload"
                            label={<FormattedMessage id={"pages.news.form.detailImage"} defaultMessage={'Ảnh chi tiết'} />}
                            name="detailImage"
                            max={1}
                            fieldProps={{
                                multiple: false,
                                name: 'file',
                                listType: 'picture-card',
                                onPreview: () => { },

                            }}
                            rules={[formItemRule.require(intl)]}
                            accept={ApprovedImageType.join(',')}
                        />
                    </Col>
                </Row>

                <ProForm.Item
                    label={<FormattedMessage id={"pages.news.form.content"} defaultMessage={'Nội dung'} />}
                >
                    <CKEditor
                        editor={ClassicEditor}
                        data={news?.content || ''}
                        onReady={uploadPlugin}
                        onChange={(_: any, editor: any) => {
                            const data = editor.getData();
                            setContent(data)
                        }}
                    />
                </ProForm.Item>

            </ProForm>
        </Modal>

    )
}
export default CreateUpdateModalForm