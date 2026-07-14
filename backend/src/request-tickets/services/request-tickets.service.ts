import * as path from 'path';
import { Injectable } from '@nestjs/common';
import { In, IsNull, LessThan, LessThanOrEqual, MoreThan, MoreThanOrEqual, Not, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ErrorMessages } from '@Constant/error';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { RequestTicketEntity } from '@/entities/request-ticket.entity';
import { UserIdentity } from '@/common/decorator/auth.decorator';
import { ApproveRequestTicketDto, CreateRequestTicketDto, RejectRequestTicketDto } from '../dto';
import { UserEntity } from '@/entities/user.entity';
import { RequestTicketStatus, RequestTicketType } from '@/common/constant/request-ticket';
import { TicketEntity } from '@/entities/ticket.entity';
import { CBadRequestException } from '@/common/exception';
import { RequestTicketPivotEntity } from '@/entities/request-ticket-pivot.entity';
import { UpdateTicketDto } from '@/tickets/dto';
import { FilesService } from '@/files/services/files.service';
import { isValidJson } from '@/common/util';
import { NotificationService } from '@/notification/services/notification.service';
import { 
  ENotificationTicket, 
  NotificationType,
} from '@/common/constant/notification';
import { format } from 'date-fns';
import { DeviceEntity } from '@/entities/device.entity';
import { NotificationFirebaseService } from '@/firebase/services/firebase.service';
import { TicketStatus } from '@/common/constant/ticket';

@Injectable()
export class RequestTicketService extends TypeOrmCrudService<RequestTicketEntity> {
  constructor(
    @InjectRepository(RequestTicketEntity)
    private requestTicketRepository: Repository<RequestTicketEntity>,
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    @InjectRepository(TicketEntity)
    private ticketRepository: Repository<TicketEntity>,
    @InjectRepository(RequestTicketPivotEntity)
    private requestTicketPivotRepository: Repository<RequestTicketPivotEntity>,
    private filesService: FilesService,
    private notiSerive: NotificationService,
    private notificationFireBasesService: NotificationFirebaseService,
    @InjectRepository(DeviceEntity)
    private deviceRepository: Repository<DeviceEntity>,

  ) {
    super(requestTicketRepository);
  }

  async updateUsedNewFileImage(file: any) {
    if (isValidJson(file)) {
      let image = [];
      const json = JSON.parse(file);
      if (json?.front) image.push(json.front);
      if (json?.back) image.push(json.back);
      await this.filesService.updateUsed(image, true);
    }
  }

  async updateUsedRequestFileImage(newFiles: any, currentFiles: any) {
    let newImage = [];
    let currentImage = [];
    if (isValidJson(newFiles)) newImage = this.__getListFrontAndBackImage(newFiles);
    if (isValidJson(currentFiles)) currentImage = this.__getListFrontAndBackImage(currentFiles);
    if (currentImage && currentImage.length > 0) {
      const fileNotUse = currentImage.filter(v => !newImage.includes(v));
      await this.filesService.updateUsed(fileNotUse, false);
    }
    await this.filesService.updateUsed(newImage, true);
  }

  __getListFrontAndBackImage(file: any) {
    let image = [];
    const json = JSON.parse(file);
    if (json?.front) image.push(json.front);
    if (json?.back) image.push(json.back);
    return image;
  }

  async create(user: UserIdentity, payload: CreateRequestTicketDto) {
    const auth = await this.userRepository.findOne(user?.sub);
    const requestTickets = await this.requestTicketRepository.find();
    let status = RequestTicketStatus.PENDING;
    const { vehicleRegistrationImage, citizenIdentificationImage, description } = payload;
    const userTicket = await this.ticketRepository.findOne({ where: { userId: auth?.id } });
    const requestTicketPivots = await this.requestTicketPivotRepository.find({ relations: ['ticket', 'requestTicket', 'user'] });
    if (payload?.type === RequestTicketType.PROVIDE) {
      if (userTicket) {
        throw new CBadRequestException(ErrorMessages.CANNOT_CREATE_NEW_REQUEST_TICKET_BECAUSE_HAD_TICKET);
      }
      const requestTicket = requestTickets.find(request => request?.type === RequestTicketType.PROVIDE && request?.userId === auth?.id && request?.status === status);
      if(requestTicket) throw new CBadRequestException(ErrorMessages.CANNOT_CREATE_NEW_PROVIDE_REQUEST_TICKET_BECAUSE_HAD_A_REQUEST)
      if (payload?.vehicleRegistrationImage) await this.updateUsedNewFileImage(payload?.vehicleRegistrationImage);
      if (payload?.citizenIdentificationImage) await this.updateUsedNewFileImage(payload?.citizenIdentificationImage);

      return await this.requestTicketRepository.save({ ...payload, status, vehicleRegistrationImage, citizenIdentificationImage, userId: auth?.id });
    } else if (payload?.type === RequestTicketType.RETURN) {
      if (!userTicket) {
        throw new CBadRequestException(ErrorMessages.CANNOT_CREATE_RETURN_REQUEST_TICKET_BECAUSE_HAD_NO_TICKET);
      }
      const requestTicket = requestTickets.find(request => request?.type === RequestTicketType.RETURN && request?.userId === auth?.id && request?.status === status);
      if(requestTicket) throw new CBadRequestException(ErrorMessages.CANNOT_CREATE_NEW_RETURN_REQUEST_TICKET_BECAUSE_HAD_A_REQUEST)
      const ticketPivots = requestTicketPivots.filter(v =>
        v?.userId === userTicket?.userId &&
        v?.ticketId === userTicket?.id &&
        v?.requestTicket?.type === RequestTicketType.PROVIDE &&
        v?.requestTicket?.status === RequestTicketStatus.APPROVED
      ).sort((a, b) => b?.createdAt?.getTime() - a?.createdAt?.getTime());
      const latestPivot = ticketPivots?.[0];
      const currentRequest = latestPivot?.requestTicket;
      const { color, licensePlates, model, vehicle, citizenIdentificationImage, vehicleRegistrationImage,userId } = currentRequest;
      const createRequestTicket = await this.requestTicketRepository.save({ userId,color, licensePlates, model, vehicle, citizenIdentificationImage, vehicleRegistrationImage, type: RequestTicketType.RETURN, status, description: payload?.description, dueAt: new Date(currentRequest?.dueAt) });
      return await this.requestTicketPivotRepository.save({ ticketId: userTicket?.id, requestTicketId: createRequestTicket?.id, userId: auth?.id })
    }
  }

  async update(id: string, user: UserIdentity, payload: UpdateTicketDto) {
    const auth = await this.userRepository.findOne(user?.sub);
    const requestTicket = await this.requestTicketRepository.findOne(id);
    if (!requestTicket || [RequestTicketStatus.APPROVED.toString(), RequestTicketStatus.REJECTED.toString()].includes(requestTicket?.status)) {
      throw new CBadRequestException(ErrorMessages.INVALID_REQUEST_STATUS);
    }
    if(auth?.id !== requestTicket?.userId) {
      throw new CBadRequestException(ErrorMessages.CANNOT_UPDATE_REQUEST_OTHERS_USER);
    }
    await this.updateUsedRequestFileImage(payload?.vehicleRegistrationImage, requestTicket?.vehicleRegistrationImage);
    await this.updateUsedRequestFileImage(payload?.citizenIdentificationImage, requestTicket?.citizenIdentificationImage);
    const { color, licensePlates, model, description, vehicle, citizenIdentificationImage, vehicleRegistrationImage } = payload;
    return await this.requestTicketRepository.update(requestTicket?.id, { color, licensePlates, model, description, vehicle, citizenIdentificationImage, vehicleRegistrationImage })
  }

  async approve(id: string, user: UserIdentity, payload: ApproveRequestTicketDto) {
    const requestTicket = await this.requestTicketRepository.findOne(id, { relations: ['user'] })
    const auth = await this.userRepository.findOne({ where: { id: user?.sub } });
    if (!requestTicket || [RequestTicketStatus.APPROVED.toString(), RequestTicketStatus.REJECTED.toString()].includes(requestTicket?.status)) {
      throw new CBadRequestException(ErrorMessages.INVALID_REQUEST_STATUS);
    }
    if (requestTicket?.type === RequestTicketType.PROVIDE) {
      const ticketProvide = await this.ticketRepository.findOne({ where: { code: payload?.code } });
      const { userId } = requestTicket;
      await this.requestTicketPivotRepository.save({ ticketId: ticketProvide?.id, userId: requestTicket?.userId, requestTicketId: requestTicket?.id });
      await this.ticketRepository.update(ticketProvide?.id, { userId, status: TicketStatus.USING });
      // Push notification web
      this.notiSerive.sendNotification(requestTicket.userId, NotificationType.REQUEST_TICKET, ENotificationTicket.CONFIRM_PROVIDE_TITTLE, ENotificationTicket.CONFIRM_PROVIDE_BODY, {
        createdAt: format(requestTicket?.createdAt, 'dd-MM-yyyy')
      });
      //End push notification
      return await this.requestTicketRepository.update(requestTicket?.id, { status: RequestTicketStatus.APPROVED });
    } else if (requestTicket?.type === RequestTicketType.RETURN) {
      const requestTicketPivot = await this.requestTicketPivotRepository.findOne({ where: { requestTicketId: requestTicket?.id }, relations: ['ticket'] });
      const dataUpdateTicket: UpdateTicketDto = { color: null, description: null, licensePlates: null, model: null, userId: null };
      await this.ticketRepository.update(requestTicketPivot?.ticket?.id, { userId: null, status: TicketStatus.UNUSED });
      // Push notification web
      this.notiSerive.sendNotification(requestTicket.userId, NotificationType.REQUEST_TICKET, ENotificationTicket.CONFIRM_RETURN_TITTLE, ENotificationTicket.CONFIRM_RETURN_BODY, {
        createdAt: format(requestTicket?.createdAt, 'dd-MM-yyyy')
      });
      //End push notification

      return await this.requestTicketRepository.update(id, { status: RequestTicketStatus.APPROVED })
    }
  }

  async reject(id: string, user: UserIdentity, payload: RejectRequestTicketDto) {
    const requestTicket = await this.requestTicketRepository.findOne(id, { relations: ['user'] })
    const auth = await this.userRepository.findOne({ where: { id: user?.sub } });
    if (!requestTicket || [RequestTicketStatus.APPROVED.toString(), RequestTicketStatus.REJECTED.toString()].includes(requestTicket?.status)) {
      throw new CBadRequestException(ErrorMessages.INVALID_REQUEST_STATUS);
    }
    if(requestTicket?.type === RequestTicketType.PROVIDE) {
      // Push notification web
      this.notiSerive.sendNotification(requestTicket.userId, NotificationType.REQUEST_TICKET, ENotificationTicket.REJECT_PROVIDE_TITTLE, ENotificationTicket.REJECT_PROVIDE_BODY, {
        createdAt: format(requestTicket?.createdAt, 'dd-MM-yyyy'),
        note: payload?.note
      });
      //End push notification
  
    } else if (requestTicket?.type === RequestTicketType.RETURN) {
      // Push notification web
      this.notiSerive.sendNotification(requestTicket.userId, NotificationType.REQUEST_TICKET, ENotificationTicket.REJECT_RETURN_TITTLE, ENotificationTicket.REJECT_RETURN_BODY, {
        createdAt: format(requestTicket?.createdAt, 'dd-MM-yyyy'),
        note: payload?.note
      });
      //End push notification

    }
    return await this.requestTicketRepository.update(requestTicket?.id, { status: RequestTicketStatus.REJECTED, note: payload?.note });
  }

  async listProvideRequest(payload: any) {
    const users = await this.userRepository.find({select:['id','username','fullname']});
    const requestTicket = await this.requestTicketRepository.find({ where: { type: RequestTicketType.PROVIDE }, relations: ['user', 'requestTicketPivot'] })
    const requestTicketPivots = await this.requestTicketPivotRepository.find({ relations: ['user', 'requestTicket', 'ticket'] })
    const dataRes = requestTicket.reduce((list, request) => {
      if (
        ((!payload?.username || request?.user?.username?.toLocaleLowerCase().includes(payload?.username?.toLocaleLowerCase()))) &&
        (!payload?.status || payload?.status === 'All' || payload?.status === request?.status) &&
        (!payload?.fullname || request?.user?.fullname?.toLocaleLowerCase().includes(payload?.fullname?.toLocaleLowerCase())) &&
        (!payload?.color || request?.color?.toLocaleLowerCase().includes(payload?.color)) &&
        (!payload?.licensePlates || request?.licensePlates?.toLocaleLowerCase().includes(payload?.licensePlates))
      ) {
        const requestTicketPivot = requestTicketPivots.find(v => v?.requestTicketId === request?.id);
        const ticket = requestTicketPivot?.ticket ?? null;
        const user = users.find(v => v?.id === request?.userId);
        return [...list, { ...request,user, ticket }];
      }
      return list;
    }, [])
    dataRes.sort((a,b) => a?.createdAt?.getTime() - b?.createdAt?.getTime())
    return { data: dataRes };
  }

  async listReturnRequest(payload: any) {
    const users = await this.userRepository.find({select:['id','username','fullname']});
    const requestTicket = await this.requestTicketRepository.find({ where: { type: RequestTicketType.RETURN }, relations: ['user', 'requestTicketPivot'] })
    const requestTicketPivots = await this.requestTicketPivotRepository.find({ relations: ['user', 'requestTicket', 'ticket'] })
    const dataRes = requestTicket.reduce((list, request) => {
      if (
        ((!payload?.username || request?.user?.username?.toLocaleLowerCase().includes(payload?.username?.toLocaleLowerCase()))) &&
        (!payload?.status || payload?.status === 'All' || payload?.status === request?.status) &&
        (!payload?.fullname || request?.user?.fullname?.toLocaleLowerCase().includes(payload?.fullname?.toLocaleLowerCase())) &&
        (!payload?.color || request?.color?.toLocaleLowerCase().includes(payload?.color)) &&
        (!payload?.licensePlates || request?.licensePlates?.toLocaleLowerCase().includes(payload?.licensePlates))
      ) {
        const requestTicketPivot = requestTicketPivots.find(v => v?.requestTicketId === request?.id);
        const ticket = requestTicketPivot?.ticket ?? null;
        const user = users.find(v => v?.id === request?.userId);
        return [...list, { ...request,user, ticket }];
      }
      return list;
    }, [])
    dataRes.sort((a,b) => a?.createdAt?.getTime() - b?.createdAt?.getTime())
    return { data: dataRes };
  }

  async createRecall(payload: CreateRequestTicketDto) {
    const auth = await this.userRepository.findOne(payload?.userId);
    const requestTickets = await this.requestTicketRepository.find();
    let status = RequestTicketStatus.PENDING;
    const userTicket = await this.ticketRepository.findOne({ where: { userId: auth?.id } });
    const requestTicketPivots = await this.requestTicketPivotRepository.find({ relations: ['ticket', 'requestTicket', 'user'] });
    if (payload?.type === RequestTicketType.RETURN) {
      if (!userTicket) {
        throw new CBadRequestException(ErrorMessages.CANNOT_CREATE_RETURN_REQUEST_TICKET_BECAUSE_HAD_NO_TICKET);
      }
      const requestTicket = requestTickets.find(request => request?.type === RequestTicketType.RETURN && request?.userId === auth?.id && request?.status === status);
      if (requestTicket) throw new CBadRequestException(ErrorMessages.CANNOT_CREATE_NEW_RETURN_REQUEST_TICKET_BECAUSE_HAD_A_REQUEST)
      const ticketPivots = requestTicketPivots.filter(v =>
        v?.userId === userTicket?.userId &&
        v?.ticketId === userTicket?.id &&
        v?.requestTicket?.type === RequestTicketType.PROVIDE &&
        v?.requestTicket?.status === RequestTicketStatus.APPROVED
      ).sort((a, b) => b?.createdAt?.getTime() - a?.createdAt?.getTime());
      const latestPivot = ticketPivots?.[0];
      const currentRequest = latestPivot?.requestTicket;
      const { color, licensePlates, model, vehicle, citizenIdentificationImage, vehicleRegistrationImage, userId } = currentRequest;
      const createRequestTicket = await this.requestTicketRepository.save({ userId, color, licensePlates, model, vehicle, citizenIdentificationImage, vehicleRegistrationImage, type: RequestTicketType.RETURN, status, description: payload?.description, dueAt: new Date(currentRequest?.dueAt) });
      return await this.requestTicketPivotRepository.save({ ticketId: userTicket?.id, requestTicketId: createRequestTicket?.id, userId: auth?.id })
    }
  }
}
