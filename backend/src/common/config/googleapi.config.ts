import { registerAs } from '@nestjs/config';

export default registerAs('googleapi', () => ({
  google_sheet_id: process.env.GOOGLE_SHEET_ID,
}));
