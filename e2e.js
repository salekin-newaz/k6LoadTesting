import http from 'k6/http'
import { check, sleep } from 'k6'

const BASE_URL = 'https://quickpizza.grafana.com'
const USERNAME= "rahulshetty123"
const PASSWORD= "rahulshetty123"
export const options={

    vus: 1,
    duration: '3s'



}


export default function(){

    let userRegistered=false;

    const registerPayLoad={
    username: `${USERNAME}-${__VU}-${__ITER}-${Date.now()}`,
    password: PASSWORD
}

const params={
    headers: {
        'Content-Type': 'application/json'
    }
}

  const regresponse=   http.post(`${BASE_URL}/api/users`, JSON.stringify(registerPayLoad), params)
       
  userRegistered= check (regresponse, {
    'response code was 201' : (regresponse)=>{
        return regresponse.status == 201

    }
  
    })
    if(!userRegistered){
        console.error(`User registration failed ${regresponse.status} ${regresponse.body}`)
    }
    sleep(1);
}
