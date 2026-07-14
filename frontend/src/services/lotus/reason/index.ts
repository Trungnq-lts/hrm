// @ts-ignore
/* eslint-disable */
import { request } from 'umi';

export const listReason = await request<API.ReasonList>('/reasons', {
  method: 'GET',
});

export async function listReasonRequest() {
  return request<API.ReasonList>('/reasons', {
    method: 'GET'
  });
}
