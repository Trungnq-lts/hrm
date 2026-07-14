
import { request } from "umi";

export async function sendEmail(data:any) {
	return await fetch(`${API_EMAIL}/api/send/send-mail`, {
		method: 'POST',
        headers:{
            'Content-Type':'application/json',
        },
        body:JSON.stringify(data)
	}).then(data => data.json())
    .catch(error => console.log(error));
}

export async function sendMail(data: any) {
    return await request('/email/send-mail', {
      method: 'POST',
      data
    })
  }
  