declare namespace API {
    type ContractHistory = {
        id?: string;
        userId?: string;
        username?: string;
        contractId?: string;
        status?: string;
        startAt?: Date;
        endAt?: Date;
        isActive?:boolean
        department?:Department
        contract?:Contract
    }

    type ContractHistoryQueryParams = {
        id?: string;
        userId?: string;
        username?: string;
        contractId?: string;
        status?: string;
        startAt?: Date;
        endAt?: Date;
        createAt?: Date;
        updateAt?: Date;
        isActive?: boolean
    }
}