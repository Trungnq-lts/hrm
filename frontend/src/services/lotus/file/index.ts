import { UploadFile } from "antd/lib/upload/interface";
import { request } from "umi";

export async function addFileToFolder(files: File,  folderName: string) {
    const formData = new FormData()
    formData.append('file', files)
  return request(`/files/upload/${folderName}`, {
    method: 'POST',
    body: formData
  });
}