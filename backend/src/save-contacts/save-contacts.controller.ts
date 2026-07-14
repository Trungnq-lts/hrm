import { Body, Controller, Get, Post, Put } from "@nestjs/common";
import * as path from 'path';
import { ConfigService } from "@nestjs/config";
import { ContactDto } from "./dto";
const { GoogleSpreadsheet } = require('google-spreadsheet');

@Controller('save-contacts')
export class SaveContactsController {
  constructor(
    private configService: ConfigService,
  ) { }
  @Post()
  async saveContact(@Body() body: ContactDto) {
    const idGoogleSheet = this.configService.get<string>('googleapi.google_sheet_id');
    const root = path.join(__dirname, '../../', 'google.json');
    const creds = require(root);
    const doc = new GoogleSpreadsheet(idGoogleSheet);
    await doc.useServiceAccountAuth(creds);
    await doc.loadInfo();
    const sheet1 = doc.sheetsByIndex[0];
    await sheet1.addRow([body?.name, body?.email, body?.company, body?.message]);
    return { success: true };
  }
}
