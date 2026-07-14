import { Injectable } from '@nestjs/common';
import { In, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { CustomerEntity } from '@/entities/customer.entity';
import { TypeOrmCrudService } from '@nestjsx/crud-typeorm';
import { customers } from '../data/customer';
import { MarketEntity } from '@/entities/market.entity';
import {  QueryParamsCustomerDto } from '../dto';
import { ProjectEntity } from '@/entities/project.entity';
import { format } from 'date-fns';

export interface CustomerName {
  id: string;
  name: string;
}

@Injectable()
export class CustomerService extends TypeOrmCrudService<CustomerEntity> {
  constructor(
    @InjectRepository(CustomerEntity)
    private repository: Repository<CustomerEntity>,
    @InjectRepository(MarketEntity)
    private marketRepository: Repository<MarketEntity>,
    @InjectRepository(ProjectEntity)
    private projectRepository: Repository<ProjectEntity>,
  ) {
    super(repository);
    // this.dumpCustomers();
  }

  async dumpCustomers() {
    const count = await this.repo.count();
    if (count == 0) {
      await this.repo.insert(customers);
    }
  }

  async delete(id: string) {
    await this.repo.softDelete({
      id: In([id]),
    });
  }

  async getManyBaseIdAndName() {
    const constomerInData = await this.repo.find();
    const dataResult: CustomerName[] = [];
    constomerInData.forEach(item => {
      const customer: CustomerName = { id: item.id, name: item.name };
      dataResult.push(customer);
    });
    return dataResult;
  }

  async getCustomerWithMarket(params: QueryParamsCustomerDto) {
    const customer = await this.repository.find();
    const martkets = await this.marketRepository.find()
    const listProject = await this.projectRepository.find({ select: ['id', 'code', 'billableEffort', 'estimationEffort', 'customerId', 'startAt', 'startAt'] });
    const data = customer.reduce((listData, c) => {
      const market = martkets.find(v => v?.id === c?.marketId);
      if ((!params?.code || (c?.code && c?.code?.toLocaleLowerCase().includes(params?.code?.toLocaleLowerCase())))
        && (!params?.company || (c?.company && c?.company?.toLocaleLowerCase().includes(params?.company?.toLocaleLowerCase())))
        && (!params?.name || (c?.name && c?.name?.toLocaleLowerCase().includes(params?.name?.toLocaleLowerCase())))
        && (!params?.marketId || (market?.id === params?.marketId))) {
        const projects = listProject.filter(v => v?.customerId === c?.id)
        let sumEstimationEffort = 0, sumBillableEffort = 0;
        const quantityProject = projects.length
        projects.forEach(project => {
          sumEstimationEffort += project.estimationEffort;
          sumBillableEffort += project.billableEffort;
        })
        return [...listData, { ...c, market, sumEstimationEffort: parseFloat(sumEstimationEffort.toFixed(2)), 
          sumBillableEffort: parseFloat(sumBillableEffort.toFixed(2)), quantityProject, projects }];
      }
      return listData;
    }, [])

    return { data };
  }

  async getCustomersInTimeRange(time: string) {
    const [projectList, customers, markets] = await Promise.all([
      this.projectRepository.find({ select: ['id', 'code', 'customerId', 'startAt', 'billableEffort', 'estimationEffort',] }),
      this.repository.find({ select: ['id', 'name', 'marketId'] }),
      this.marketRepository.find({ select: ['id', 'name',] }),
    ])
    const data = customers.reduce((list, customer) => {
      const customerPojects = projectList.filter(v => 
        (time.length > 4 && v?.startAt &&  format(v?.startAt, 'MM/yyyy') == time && v?.customerId === customer.id) 
        || (time.length == 4 && v?.startAt && format(v?.startAt, 'yyyy') == time && v?.customerId === customer.id) 
      )
      if (customerPojects.length > 0) {
        const currentMarket = markets.find(market => customer.marketId === market.id)
        return [...list, { ...customer, customerPojects, currentMarket }]
      } 
      return list
    }, [])
    return { data }
  }

  async getmarketsInTimeRange(time: string) {
    const [projectList, customers, markets] = await Promise.all([
      this.projectRepository.find({ select: ['id', 'code', 'customerId', 'startAt', 'billableEffort', 'estimationEffort',] }),
      this.repository.find({ select: ['id', 'name', 'marketId'] }),
      this.marketRepository.find({ select: ['id', 'name',] }),
    ])
    const data = markets.reduce((list, market) => {
      const currentCustomer = customers.filter(v => v.marketId === market.id)
      const marketProjects = projectList.filter(project => {
        let check: boolean = false
        for(const customer of  currentCustomer ) {
          if (time.length > 4 && project?.startAt && format(project?.startAt, 'MM/yyyy') == time && project?.customerId === customer?.id) {
            check = true 
            continue 
          } else if (time.length == 4 && project?.startAt && format(project?.startAt, 'yyyy') == time && project?.customerId === customer?.id) {
            check = true 
            continue
          }
      }
      return check
    })
      if (marketProjects.length > 0) {
        return [...list, { ...market, marketProjects }]
      }
      return list
    }, [])
    return { data }
  }
}
