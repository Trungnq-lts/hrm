import { ApprovedImageType } from "@/consts/news";

export const uploadAdapter = (loader: any) => {
    return {
        upload: () => {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = (event: any) => {
                    resolve({ default: event?.target?.result });
                };
                loader.file.then((file: File) => {
                    if(!ApprovedImageType.includes(file?.type)){
                        reject("Bạn chỉ được upload ảnh jpg và jpeg")
                    }
                    else if(+file.size > 4000000){
                        reject("Ảnh không được vượt quá kích thước 4MB")
                    }
                    reader.readAsDataURL(file);
                });
            });
        },
    };
};
export const uploadPlugin = (editor: any) => {
    editor.plugins.get("FileRepository").createUploadAdapter = (loader: any) => {
        return uploadAdapter(loader);
    };
};