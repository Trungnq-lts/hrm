
declare namespace API {
    type Notifications = {
        id?: string,
        subject?: string,
        message?: string,
        linkToNews?: string,
        type?: string,
        status?: string,
        topicName?: string,
        updatedAt?: Date,
        createdAt?: Date,
        deletedAt?: Date
    }

    type NotificationsQueryParams = {
        id?: string,
        subject?: string,
        message?: string,
        linkToNews?: string,
        type?: string,
        status?: string,
        current?: number,
        pageSize?: number,
    }

    type CreateNotifications = {
        subject?: string,
        type?: string,
        message?: string,
        description?: string,
        companyId?: string,
        departmentId?: string,
        status?:string,
        department?: {
            key: string,
            label: string,
            value: string
        }
        users?: {
            key: string,
            label: string,
            value: string
        }[]
    }
}