import { getIntl } from 'umi';

const intl = getIntl();

export function intlFormatMessage(id: string, defaultMessage?: string): string {
  return intl.formatMessage({ id: id, defaultMessage: defaultMessage });
}
