import { defaultTopicName, NotificationType } from '@/consts/notification';
import { request } from 'umi';

export async function getNotifications(p?: any, options?: { [key: string]: any }) {
    const params: any = {}

    const { current, pageSize, subject } = p;
    if (current) {
        params.currentPage = current
    }

    if (pageSize) {
        params.pageSize = pageSize
    }

    if (subject) {
        params.subject = subject;
    }

    return await request(`/firebase/notifications`, { method: 'GET', params: params });
}

export async function createNotifications(payload: API.CreateNotifications) {
    const { companyId, department, message, subject, description, type, users, status } = payload;
    let topicName = '';
    if (type === NotificationType.COMPANY) {
        topicName = companyId || ''
    } else if (type === NotificationType.DEPARTMENT) {
        topicName = department?.value || ''
    } else if (type === NotificationType.ALL) {
        topicName = defaultTopicName
    }
    return await request(`/firebase/notifications`, {
        method: 'POST',
        data: {
            message,
            subject,
            description,
            type,
            users: users?.map(user => user.value),
            status,
            topicName
        }
    })
}

export async function updateNotification(id: string, payload: API.CreateNotifications) {
    const { companyId, department, message, subject, description, type, users, status } = payload;
    let topicName:any = '';
    if (type === NotificationType.COMPANY) {
        topicName = companyId || ''
    } else if (type === NotificationType.DEPARTMENT) {
        topicName = department?.value || department || ''
    } else if (type === NotificationType.ALL) {
        topicName = defaultTopicName
    }
    return await request(`/firebase/notifications/${id}`, {
        method: 'PATCH',
        data: {
            message,
            subject,
            description,
            type,
            users: users?.map(user => user.value),
            status,
            topicName
        }
    })
}