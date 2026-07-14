// @ts-ignore
/* eslint-disable */

declare namespace API {
  type ReasonListItem = {
    id: string;
    title: string;
    content: string;
    code: string;
    createAt: string;
    updatedAt: string;
    deletedAt: string;
  };

  type ReasonList = {
    data?: ReasonListItem[];
    total?: number;
  };

  type ReasonLinkRequest = {
    id?: string;
    title?: string;
    content?: string;
    code?: string;
  };
}
