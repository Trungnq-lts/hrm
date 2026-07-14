import { ReactNode } from "react";

export const formItemRule = {
  require: (intl: any, message?: ReactNode) => ({
    required: true,
    message: message || intl.formatMessage({ id: 'pages.request.createForm.requiredTimeLeave', defaultMessage: 'Bạn phải nhập trường này' })
  }),
  minLength: (intl: any, length: number) => ({
    min: length,
    message: intl.formatMessage({ id: 'pages.common.minLength' }, { length })
  }),
  maxLength: (intl: any, length: number) => ({
    max: length,
    message: intl.formatMessage({ id: 'pages.common.maxLength' }, { length })
  }),
  notEmpty: (intl: any,) => ({
    whitespace: true,
    message: intl.formatMessage({ id: 'pages.common.notEmpty' })
  }),
  pattern: (intl: any, idErrorMessage: string, pattern: RegExp) => ({
    pattern: pattern,
    message: intl.formatMessage({ id: idErrorMessage, defaultMessage: 'không hợp lệ' })
  }),
  email: (intl: any) => ({
    type: 'email',
    message: intl.formatMessage({ id: 'pages.searchTable.updateForm.user.isEmail', defaultMessage: 'Email không phải là một email hợp lệ' })
  })
}