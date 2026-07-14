
declare namespace API {
    import { UploadFile } from "antd/es/upload/interface"
    type News = {
        id?: string;
        thumbnailImage?: string;
        detailImage?: string;
        title?: string;
        content?: string;
        author?: string;
        displayStartDate?: string;
        displayEndDate?: string;
        status?: 'draft' | 'publish'
        createdAt?: string;
        updatedAt?: string;
    }

    type NewsRequest = {
        data: News [],
        count:number,
        total:number,
        page:number,
        pageCount:number,
    }

    type GetNewsParams ={
        id?: string;
        thumbnailImage?: string;
        detailImage?: string;
        title?: string;
        content?: string;
        author?: string;
        displayStartDate?: string;
        displayEndDate?: string;
        status?: 'draft' | 'publish'
        createdAt?: string;
        updatedAt?: string;
        current?: number;
        pageSize?: number;
        period?: any;
    }

    type PostNewsForm={
        title?: string;
        displayStartDate?: string;
        displayEndDate?: string;
        thumbnailImage?: UploadFile[];
        detailImage?: UploadFile[];
        content?:any
    }

    type PostNewsBody={
        title?: string;
        displayStartDate?: string;
        displayEndDate?: string;
        thumbnailImage?: string;
        detailImage?: string;
        content?:string
    }
}