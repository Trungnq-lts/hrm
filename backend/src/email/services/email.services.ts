import { Injectable } from "@nestjs/common";
import { HttpService } from "@nestjs/axios";
import { catchError, firstValueFrom } from 'rxjs';
import { CBadRequestException } from "@Common/exception";
import { ErrorMessages } from "@Constant/error";
@Injectable()
export class EmailService {
  constructor(private readonly httpService: HttpService) { }
  async sendMail(dataMail: any): Promise<any> {
    const { data } = await firstValueFrom(
      this.httpService.post(`http://${process.env.MAIL_HOST ?? 'localhost'}:${process.env.MAIL_POST ?? '3001'}/api/send/send-mail`, dataMail)
        .pipe(
          catchError((error: any) => {
            console.log("EmailService => error", error)
            throw new CBadRequestException(ErrorMessages.ERROR_SEND_MAIL);
          }),
        ),
    );
    return data;
  }

}