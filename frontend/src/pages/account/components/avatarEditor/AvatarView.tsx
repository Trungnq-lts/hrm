import { ROUTES } from "@/consts/route";
import { getToken } from "@/utils/token";
import { CameraOutlined, UserOutlined } from "@ant-design/icons";
import { message, Upload, Skeleton, Button, Image, Avatar } from "antd";
import { useState } from "react";
import { useIntl, useModel, history, FormattedMessage } from "umi";
import styles from '../BaseView.less';
import ImgCrop from 'antd-img-crop';
import type { RcFile, UploadFile } from 'antd/es/upload/interface';

const AvatarView = () => {
  const { initialState } = useModel('@@initialState');
  if (!initialState) {
    return <Skeleton active />;
  }
  const { currentUser } = initialState;
  if (!currentUser || !currentUser.username) {
    return <Skeleton active />;
  }
  const authData = getToken();
  const token = authData.accessToken;
  const authHeader = `Bearer ${token}`;
  const getAvatarURL = () => {
    return `${API_URL}/${currentUser.username}/avatar/${currentUser.username}.png`
  };
  const [imageError, setImageError] = useState(false);
  const handleImageError = () => {
    setImageError(true);
  };
  const intl = useIntl();
  const [avatarUrl, setAvatarUrl] = useState(getAvatarURL())

  const onChange = (info: any) => {
    if (info?.file.status === 'done') {
      message.success(
        intl.formatMessage({
          id: 'component.message.updated',
          defaultMessage: 'Cập nhật thành công!',
        }),
      );
      setAvatarUrl(info?.file.response.url)
      const reload = setTimeout(() => {
        window.location.reload()
        return (() => clearTimeout(reload))
      }, 700)
      return true;
    } else if (info?.file.status === 'error') {
      message.error(
        intl.formatMessage({
          id: 'component.message.updatedError',
          defaultMessage: 'Cập nhật bị lỗi. Xin thử lại!',
        }),
      );
      history.push(ROUTES.PROFILE)
      return false;
    }
  }
  // Check types of file upload
  const allowedExtensions = ['jpg', 'jpeg', 'gif', 'png', 'svg'];
  function isImage(file: RcFile) {
    const extension = file.name.split('.').pop()?.toLowerCase();
    return extension && allowedExtensions.includes(extension);
  }
  function beforeUpload(file: RcFile) {
    if (!isImage(file)) {
      message.error(
        intl.formatMessage({
          id: 'error.Can not upload with other types file',
          defaultMessage: 'Chỉ tải lên tệp dưới dạng JPG, JPEG, GIF, PNG và SVG!',
        }),
      );
      return false;
    }
    return true;
  }
  // On preview
  const onPreview = async (file: UploadFile) => {
    let src = file.url as string;
    if (!src) {
      src = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.readAsDataURL(file.originFileObj as RcFile);
        reader.onload = () => resolve(reader.result as string);
      });
    }
    const image = new Image();
    image.src = src;
    const imgWindow = window.open(src);
    imgWindow?.document.write(image.outerHTML);
  };
  return (
    <>
      <div className={styles.avatar}>
        <div style={{ position: 'relative' }} className={styles.avatarView}>
          {imageError ?
            <Avatar size={150} icon={<UserOutlined />} />
            : (<Image
              src={avatarUrl}
              style={{ width: 150, height: 150, borderRadius: '50%', objectFit: 'cover', border: '1px solid #eeee' }}
              onError={handleImageError}
            />)}
          <ImgCrop
            modalClassName={styles.titleModalSetAvatar}
            modalTitle={intl.formatMessage({ id: 'app.settings.titleModalSetAvatar', defaultMessage: 'Chỉnh sửa ảnh đại diện' })}
            rotate
          >
            <Upload
              className={styles.camera}
              type="select"
              headers={{ Authorization: authHeader }}
              action={`${API_URL}/files/avatar`}
              showUploadList={false}
              onChange={onChange}
              onPreview={onPreview}
              beforeUpload={beforeUpload}
            >
              <Button style={{ position: 'absolute', bottom: 8, left: 110 }} className={styles.iconCamera} icon={<CameraOutlined />} />
            </Upload>
          </ImgCrop>
        </div>
      </div>

    </>
  );
};

export default AvatarView;