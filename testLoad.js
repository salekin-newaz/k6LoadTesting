import http from 'k6/http'
import { sleep } from 'k6'

export const options= {

    vus : 3,
    duration : '10s',

    thresholds : {
        'http_req_duration' : ['p(95)<100'],
        'http_req_failed' : ['rate<0.5']
    }
}

export default function(){

http.get('https://quick.izza.grafana.com/');
sleep(1)
}

//http_req_duration -> Time taken for the request + Time taken for response 300ms, 346, 33ms
