import * as path from 'path';
import { Injectable } from '@nestjs/common';
import { In, IsNull, LessThan, LessThanOrEqual, MoreThan, MoreThanOrEqual, Not, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ErrorMessages } from '@Constant/error';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { TicketEntity } from '@/entities/ticket.entity';
import { UserIdentity } from '@/common/decorator/auth.decorator';
import { CreateRequestTicketDto, TicketDto } from '@/request-tickets/dto';
import { CBadRequestException, CNotFoundRequestException } from '@/common/exception';
import { RequestTicketEntity } from '@/entities/request-ticket.entity';
import { RequestTicketPivotEntity } from '@/entities/request-ticket-pivot.entity';
import { RequestTicketStatus, RequestTicketType } from '@/common/constant/request-ticket';
import { UserEntity } from '@/entities/user.entity';
import { ContractEntity } from '@/entities/contract.entity';
import { ContractCode } from '@/common/constant/contract';
import { CreateTicketDto } from '../dto';
import { TicketStatus } from '@/common/constant/ticket';

@Injectable()
export class TicketService extends TypeOrmCrudService<TicketEntity> {
  constructor(
    @InjectRepository(TicketEntity)
    private ticketRepository: Repository<TicketEntity>,
    @InjectRepository(RequestTicketEntity)
    private requestTicketRepository: Repository<RequestTicketEntity>,
    @InjectRepository(RequestTicketPivotEntity)
    private requestTicketPivotRepository: Repository<RequestTicketPivotEntity>,
    @InjectRepository(UserEntity)
    private userRepository: Repository<UserEntity>,
    @InjectRepository(ContractEntity)
    private contractRepository: Repository<ContractEntity>,
  ) {
    super(ticketRepository);
  }

  async createTicket(user: UserIdentity, payload: TicketDto[]) {
    let duplicateCode = [];
    let promises = [];
    let CCU = 10;
    const tickets = await this.ticketRepository.find({ select: ['id', 'code', 'userId'] });
    const listCodeTicket = [];
    for (const item of payload) {
      if (listCodeTicket.find(v => v === item?.code)) {
        duplicateCode.push(item?.code);
      } else {
        listCodeTicket.push(item?.code);
      }
    }

    for (const item of listCodeTicket) {
      if (tickets.find(v => v?.code === item)) {
        duplicateCode.push(item);
      }
    }
    if (duplicateCode.length > 0) {
      throw new CBadRequestException(ErrorMessages.CODE_TICKET_DUPLICATE, duplicateCode.join(', '));
    }
    for (const item of listCodeTicket) {
      promises.push(this.ticketRepository.save({ code: item, status: TicketStatus.UNUSED }))
    }
    const totalBatch = Math.ceil(promises.length / CCU)
    for (let i = 0; i < totalBatch; i++) {
      const batch = promises.splice(0, CCU)
      await Promise.all(batch)
    }
  }

  async update(id:string,user: UserIdentity, payload: TicketDto) {
    let duplicateCode = [];
    const tickets = await this.ticketRepository.find({ select: ['id', 'code', 'userId'] });
    const requestTicketPivots = await this.requestTicketPivotRepository.find({ relations: ['ticket', 'requestTicket', 'user'] });
    const currentTicket = tickets.find(v => v?.id === id);
    if(!currentTicket) throw new CBadRequestException(ErrorMessages.INVALID_TICKET)

    for (const item of tickets) {
      if (item?.code === payload?.code && item?.id !== id){
        duplicateCode.push(payload?.code);
        break;
      }
    }
    if (duplicateCode.length > 0) {
      throw new CBadRequestException(ErrorMessages.CODE_TICKET_DUPLICATE, duplicateCode.join(', '));
    }
    if (currentTicket?.userId) {
      const ticketPivots = requestTicketPivots.filter(v =>
        v?.userId === currentTicket?.userId &&
        v?.ticketId === id &&
        v?.requestTicket?.type === RequestTicketType.PROVIDE &&
        v?.requestTicket?.status === RequestTicketStatus.APPROVED
      ).sort((a, b) => b?.createdAt?.getTime() - a?.createdAt?.getTime());
      const latestPivot = ticketPivots?.[0];
      const currentRequest = latestPivot?.requestTicket;
      const { userId, color, licensePlates, model, description, vehicle, citizenIdentificationImage, vehicleRegistrationImage } = payload
      await this.requestTicketRepository.update(currentRequest?.id, { userId, color, licensePlates, model, description, vehicle, citizenIdentificationImage, vehicleRegistrationImage })
      await this.requestTicketPivotRepository.save({ userId: payload?.userId, ticketId: currentTicket?.id, requestTicketId: currentRequest?.id })
    } else {
      const { userId, color, licensePlates, model, description, vehicle, citizenIdentificationImage, vehicleRegistrationImage } = payload
      const saveRequestTicket = await this.requestTicketRepository.save({userId, color, licensePlates, model, description, vehicle, citizenIdentificationImage, vehicleRegistrationImage, type: RequestTicketType.PROVIDE, status: RequestTicketStatus.APPROVED })
      await this.requestTicketPivotRepository.save({userId: payload?.userId, ticketId: currentTicket?.id, requestTicketId: saveRequestTicket?.id})
    }
    return await this.ticketRepository.update(id,{code: payload?.code, userId: payload?.userId, status: TicketStatus.USING});
  }

  async listTicket(payload:TicketDto) {
    const users = await this.userRepository.find({select:['id','username','fullname']});
    const tickets = await this.ticketRepository.find({ relations: ['user','requestTicketPivot']});
    const requestTickets = await this.requestTicketRepository.find({ where: { status: RequestTicketStatus.APPROVED, type: RequestTicketType.PROVIDE } })
    const requestTicketPivots = await this.requestTicketPivotRepository.find({ relations: ['ticket', 'requestTicket', 'user'] });
    let data = tickets.reduce((list,ticket) => {
      let currentRequest = new RequestTicketEntity;
      let user = null;
      if (ticket?.userId) {
        const ticketPivots = requestTicketPivots.filter(v =>
          v?.userId === ticket?.userId &&
          v?.ticketId === ticket?.id &&
          v?.requestTicket?.type === RequestTicketType.PROVIDE &&
          v?.requestTicket?.status === RequestTicketStatus.APPROVED
        ).sort((a, b) => b?.createdAt?.getTime() - a?.createdAt?.getTime());
        const latestPivot = ticketPivots?.[0];
        currentRequest = latestPivot?.requestTicket;
        user = users.find(v => v?.id === ticket?.userId);
      }
      if(
        (!payload?.code || ticket?.code.toLocaleLowerCase().includes(payload?.code?.toLocaleLowerCase()) ) &&
        (!payload?.username || ticket?.user?.username.toLocaleLowerCase().includes(payload?.username.toLocaleLowerCase())) &&
        (!payload?.status || ticket?.status.toLocaleLowerCase().includes(payload?.status.toLocaleLowerCase())) &&
        (!payload?.licensePlates || currentRequest?.licensePlates.toLocaleLowerCase().includes(payload?.licensePlates?.toLocaleLowerCase()) ) &&
        (!payload?.color || currentRequest?.color.toLocaleLowerCase().includes(payload?.color?.toLocaleLowerCase()) ) &&
        (!payload?.model || currentRequest?.model.toLocaleLowerCase().includes(payload?.model?.toLocaleLowerCase()) ) &&
        (!payload?.vehicle || currentRequest?.vehicle.toLocaleLowerCase().includes(payload?.vehicle?.toLocaleLowerCase()) )     
      ){
        const { citizenIdentificationImage,color,description,licensePlates,model,vehicleRegistrationImage,vehicle } = currentRequest;
        return [...list,{...ticket,user,citizenIdentificationImage,color,description,licensePlates,model,vehicleRegistrationImage,vehicle}]
      }else{
        return list
      }
    },[])
    data.sort((a,b) => a.code - b.code);
    return {data}
  }

  async myTicket(user: UserIdentity) {
    const currentUser = await this.userRepository.findOne({ where: { id: user?.sub } })
    const contract = await this.contractRepository.findOne({ where: { id: currentUser?.contractId } })
    if ( contract &&
      (contract?.code === ContractCode.HDCT_1_NAM ||
      contract?.code === ContractCode.HDCT_2_NAM ||
      contract?.code === ContractCode.HDCT_6_THANG ||
      contract?.code === ContractCode.HDKXDTH)
    ) {
      const ticket = await this.ticketRepository.findOne({ where: { userId: user?.sub }, relations: ['user'] });
      if (ticket && ticket?.userId) {
        const requestTicketPivots = await this.requestTicketPivotRepository.find({ relations: ['ticket', 'requestTicket', 'user'] });
        const ticketPivots = requestTicketPivots.filter(v =>
          v?.userId === ticket?.userId &&
          v?.ticketId === ticket?.id &&
          v?.requestTicket?.type === RequestTicketType.PROVIDE &&
          v?.requestTicket?.status === RequestTicketStatus.APPROVED
        ).sort((a, b) => b?.createdAt?.getTime() - a?.createdAt?.getTime());
        const latestPivot = ticketPivots?.[0];
        const currentRequest = latestPivot?.requestTicket;
        return { ...currentRequest, code: ticket.code }
      } else {
        const requestTicketList = await this.requestTicketRepository.find({ where: { userId: user?.sub }, relations: ['user'] })
        const requestTicket = requestTicketList.filter(v =>
          v?.userId === user?.sub &&
          v?.type === RequestTicketType.PROVIDE &&
          (v?.status === RequestTicketStatus.PENDING)
        ).sort((a, b) => b?.createdAt?.getTime() - a?.createdAt?.getTime())
        if (requestTicket.length > 0) {
          const { citizenIdentificationImage, color, description, licensePlates, model, vehicleRegistrationImage, vehicle, type, status, userId, id } = requestTicket?.[0]
          return { citizenIdentificationImage, color, description, licensePlates, model, vehicleRegistrationImage, vehicle, type, status, userId, id } 
        }
      }
    }
    return
    
  }

  async listTicketAvaiable(){
    const data = await this.ticketRepository.find({ where:{status: TicketStatus.UNUSED} });
    return {data}
  }

  async listTicketHistory(payload) {
    const requestPivot = await this.requestTicketPivotRepository.find({ relations: ['requestTicket', 'user'] })
    const data = requestPivot.reduce((list, item) => {
      if (item?.ticketId === payload?.id &&
        item?.requestTicket?.status === RequestTicketStatus.APPROVED) 
      {
        const {id, ticketId, requestTicketId, requestTicket, userId, user, createdAt} = item
        return [...list, { id, ticketId, requestTicketId, requestTicket, userId, username: user.username, createdAt}]
      } else {
        return list
      }
    }, [])
    data.sort((a, b) => b?.createdAt?.getTime() - a?.createdAt?.getTime())
    return data
  }

  async startUploadFile(file: Express.Multer.File) {
    if (!['text/csv', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'].includes(file.mimetype)) {
      return false;
    }

    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const XLSX = require('xlsx');
    const wb = XLSX.read(file.buffer, { type: 'buffer' });
    const wsName = wb.SheetNames[0];
    const ws = wb.Sheets[wsName];
    const data = XLSX.utils.sheet_to_json(ws, {
      raw: false,
    });

    if (!data) {
      throw new CBadRequestException(ErrorMessages.INVALID_FILE);
    }
    const ticketInData = await this.repo.find();
    const userList = await this.userRepository.find()
    const listNewTicket: CreateTicketDto[] = [];
    const listNewRequestTicket: CreateRequestTicketDto[] = [];
    const listTicketUpdate: TicketEntity[] = [];
    const listRequestTicketUpdate: RequestTicketEntity[] = [];
    const listUserHasTicket = []
    const invalidUser = []
    data.forEach(item => {
      const ticketExist = ticketInData.find(x => x?.code?.toLocaleLowerCase() === String(Object.values(item)[3])?.trim().toLocaleLowerCase())
      const user = userList.find(x => x.username.toLocaleLowerCase() === String(Object.values(item)[1])?.trim().toLocaleLowerCase());
      if (!user) invalidUser.push(String(Object.values(item)[1]))
      const userHasTicket = ticketInData.find(x => x.userId === user?.id)
      if (userHasTicket) listUserHasTicket.push(user?.username)
      if (ticketExist) {
        //Override current ticket
        if(user && ticketExist.userId !== user?.id && !userHasTicket){
          ticketExist.userId = user && user?.id;
          listTicketUpdate.push({...ticketExist, status: TicketStatus.USING})
          const requestTicket: RequestTicketEntity = {}
          requestTicket.userId = user?.id;
          requestTicket.type = RequestTicketType.PROVIDE;
          requestTicket.status = RequestTicketStatus.APPROVED;
          requestTicket.description = String(Object.values(item)[8] ?? null)?.trim();
          requestTicket.licensePlates = String(Object.values(item)[4])?.trim();
          requestTicket.vehicle = String(Object.values(item)[5])?.trim();
          requestTicket.model = String(Object.values(item)[6])?.trim();
          requestTicket.color = String(Object.values(item)[7])?.trim();
          listRequestTicketUpdate.push({...requestTicket})
        }
      } else {
        //Create new
        if (user && !userHasTicket) {
          listNewTicket.push({ 
            userId: user?.id, 
            code: String(Object.values(item)[3])?.trim(),
            status: TicketStatus.USING
          })
          listNewRequestTicket.push({
            userId: user?.id,
            type: RequestTicketType.PROVIDE,
            status: RequestTicketStatus.APPROVED,
            description: String(Object.values(item)[8] ?? null)?.trim(),
            licensePlates: String(Object.values(item)[4])?.trim(),
            vehicle: String(Object.values(item)[5])?.trim(),
            model: String(Object.values(item)[6])?.trim(),
            color: String(Object.values(item)[7])?.trim(),
          })
        } else if (!user) {
          listNewTicket.push({
            code: String(Object.values(item)[3])?.trim()
          })
        }
      }
    })
    try {
      const updateTicket = await this.repo.save(listTicketUpdate)
      const updateRequestTicket = await this.requestTicketRepository.save(listRequestTicketUpdate)
      updateTicket.forEach((x) => {
        updateRequestTicket.forEach(async (y) => {
          if (x.userId === y.userId) {
            await this.requestTicketPivotRepository.save({
              userId: x.userId,
              ticketId: x.id,
              requestTicketId: y.id
            })
          }
        })
      })
    } catch (error) {
      throw new CBadRequestException(ErrorMessages.INVALID_FILE);
    }

    try {
      const saveTicket = await this.repo.save(listNewTicket);
      const saveRequestTicket = await this.requestTicketRepository.save(listNewRequestTicket)
      saveTicket.forEach((x) => {
        saveRequestTicket.forEach(async (y) => {
          if(x.userId === y.userId) {
            await this.requestTicketPivotRepository.save({
              userId: x.userId,
              ticketId: x.id,
              requestTicketId: y.id
            })
          }
        })
      })
    } catch (error) {
      throw new CBadRequestException(ErrorMessages.INVALID_FILE);
    }
    if (invalidUser.length > 0) throw new CNotFoundRequestException(ErrorMessages.CAN_NOT_FOUND_USER, invalidUser.join(','));
    if (listUserHasTicket.length > 0) throw new CBadRequestException(ErrorMessages.USER_HAS_TICKET, listUserHasTicket.join(','));

  }
}
