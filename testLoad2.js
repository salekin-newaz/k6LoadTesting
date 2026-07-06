import http from 'k6/http'
import { check, sleep } from 'k6'
import { Trend } from 'k6/metrics'
const apiResponseTime = new Trend('pizza_response_time') // Track response time
const pizzaRequestTime = new Trend('pizza_request_time') // Track response time

export const options = {

    stages: [
        { duration: '4s', target: 2 }, // ramp up to 2 VU over 4 seconds
        { duration: '5s', target: 5 }, // Stay at 5 Vus for 5 second
        { duration: '3s', target: 0 } //Ramp down to 0 VUs over 3 seconds
    ],

    thresholds: {
        'http_req_duration': ['p(95)<400'],
        'http_req_failed': ['rate<0.1'],
        'checks': ['rate>0.9'],
        'http_req_duration{name:api}': ['p(95)<500'],
        'http_req_failed{named:api}': ['rate<0.1'],
        'pizza_response_time': ['p(95)<400'],
        'pizza_request_time': ['p(95)<400'],
    }
}

export default function () {

    const response = http.get('https://quickpizza.grafana.com/'); // 200 status, login failed

    apiResponseTime.add(response.timings.waiting);
    pizzaRequestTime.add(response.timings.sending);

    //Response,timing.duration=
    //DNS Lookup +
    //TCP connection +
    //TLS handshake (if HTTPS) +
    //Sending request (HTTPS request) +
    // Waiting for the response (server processing) +
    // Receiving response (HTTPS response download)

    check(response, {
        'status is 200': (r) => r.status === 200,
        'page contain pizza': (r) => {
            r.body.includes('pizza')
        }
    })

    http.get('https://quickpizza.grafana.com/api/pizza', {
        tags: { name: 'api' }
    }); // 200 status, login failed

    sleep(1)
}

//http_req_duration -> Time taken for the request + Time taken for response 300ms, 346, 33ms
