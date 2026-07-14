declare namespace API {
  type OfferListItem = {
    id?: string;
    username?: string;
    name?: string;
    code?: string;
    email?: string;
    phone?: string | number;
    evaluate?: string;
    status?: string;
    action?: string;
    cvId?: string | { label: string, value: string, };
    cv?:API.CvListItem;
    roundResult?: API.CvCreateRoundResult[];
    jobName?:string;
  }

  type OfferList = {
    data?: OfferListItem[];
    total?: number;
  }

  type OfferQueryParams = {
    username?: string;
    name?: string;
    code?: string;
    email?: string;
    phone?: string | number;
    deletedAt?: String;
    updatedAt?: String;
    createdAt?: String;
    importer?: String;
    current?: number;
    pageSize?: number;
  }
}