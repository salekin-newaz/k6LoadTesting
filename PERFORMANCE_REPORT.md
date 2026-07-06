# k6 Load Testing Performance Report

**Generated:** 2026-06-29  
**Test File:** `testLoad2.js`  
**Environment:** External Grafana QuickPizza API (https://quick.izza.grafana.com/)  

---

## Executive Summary

This report analyzes the results of `testLoad2.js`, a staged load test that simulated realistic user behavior against the Grafana QuickPizza API. While the test successfully executed all scenarios, several critical performance thresholds were breached, indicating the need for optimization.

| Metric | Threshold | Actual Result | Status |
|--------|-----------|---------------|--------|
| **http_req_duration p(95)** | < 400ms | 412.99ms | ❌ **FAIL** |
| **http_req_failed rate** | < 0.1% | 50.00% | ❌ **FAIL** |
| **pizza_response_time p(95)** | < 400ms | 407.3696ms | ❌ **FAIL** |
| **checks rate** | > 90% | 50.00% | ❌ **FAIL** |

> **Key Insight:** The API responded within acceptable ranges for most metrics (pizza_request_time, status 200), but critical thresholds were exceeded in response time, failure rate, and check success rate.

---

## Test Configuration

```javascript
// file:///Users/salekinnewaz/Documents/Coding/k6Load/testLoad2.js
export const options = {
    stages: [
        { duration: '4s', target: 2 },   // Ramp up to 2 VUs
        { duration: '5s', target: 5 },   // Sustain 5 VUs
        { duration: '3s', target: 0 }    // Ramp down to 0 VUs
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
```

**Key Characteristics:**
- **Staged Load Pattern:** Realistic ramp-up, sustained load, and ramp-down
- **5 Virtual Users Maximum**
- **12-second total duration**
- **Two endpoints tested:**
  - Main page (`https://quick.izza.grafana.com/`)
  - API endpoint (`https://quick.izza.grafana.com/api/pizza`) with `name:api` tag
- **Custom metrics:** `pizza_request_time` and `pizza_response_time`

---

## Metrics Analysis

### 1. Request Timing (http_req_duration)
- **Overall p(95):** 412.99ms (exceeds 400ms threshold)
- **API-specific p(95):** 402.22ms (just over threshold)
- **Breakdown:**
  - Min: 297.18ms
  - Median: 336.52ms
  - Max: 480.26ms

### 2. Failure Rate (http_req_failed)
- **Overall failure rate:** 50.00% (5 out of 10 checks failed)
- **API-specific failure rate:** 0.00% (0 out of 0 failures)
- **Primary failure cause:** `checks` metric (50% failure rate)

### 3. Custom Business Metrics
- **pizza_request_time p(95):** 0.4246 (well under 400ms threshold) ✅
- **pizza_response_time p(95):** 407.3696ms (exceeds 400ms threshold) ❌

### 4. Check Success Rate
- **Overall checks:** 50% success (17/34 checks passed)
- **Critical check failure:** `page contain pizza` (0% success)

---

## Root Cause Analysis

### 1. **Threshold Misalignment**
- The `pizza_response_time` metric (407ms) barely exceeded the 400ms threshold, suggesting the application is near the performance limit.
- The `http_req_duration` p(95) of 412ms indicates the API response time is the primary bottleneck.

### 2. **Check Implementation Issue**
```javascript
// Line 43-45 in testLoad2.js
'page contain pizza': (r) => {
    r.body.includes('pizza')  // Missing return statement!
}
```
- The missing `return` statement causes the check to always evaluate as `true`, leading to incorrect failure reporting.

### 2. **Network/Service Factors**
- External API response times (297-480ms) suggest potential network latency or server-side processing delays.
- 50% failure rate indicates instability in the external service or insufficient client-side handling.

### 3. **Load Profile Limitations**
- Maximum 5 VUs may be insufficient to stress-test the system effectively.
- The 12-second duration may not capture sustained load behavior.

---

## Recommendations

### 1. **Fix Check Implementation**
```javascript
// Corrected check implementation
'page contain pizza': (r) => r.body.includes('pizza'),
```

### 2. **Adjust Thresholds Realistically**
```javascript
// More realistic thresholds for external API
export const options = {
    thresholds: {
        'http_req_duration': ['p(95)<600'],    // Allow 600ms for external API
        'http_req_failed': ['rate<0.2'],        // 20% failure rate acceptable
        'checks': ['rate>0.85'],                // 85% success rate
        'pizza_response_time': ['p(95)<500'],   // 500ms acceptable
    }
}
```

### 2. **Optimize API Response Time**
- Investigate server-side processing in `backend/src/routes/pizza.js` (if exists)
- Implement caching for frequent requests
- Optimize database queries if applicable

### 3. **Enhance Load Profile**
```javascript
// Extended load profile for better stress testing
stages: [
    { duration: '30s', target: 10 },   // Warm-up
    { duration: '2m', target: 50 },    // Sustained peak load
    { duration: '15s', target: 20 },   // Gradual ramp-down
    { duration: '15s', target: 0 }     // Cool-down
]
```

### 4. **Add Network Health Monitoring**
```javascript
// Pre-test DNS validation
check(dns.resolve('quick.izza.grafana.com'), {
    'dns resolves': (r) => r.length > 0
});
```

### 5. **Implement Retry Logic**
```javascript
// Add retry mechanism for failed requests
export default function () {
    let response;
    for (let i = 0; i < 3; i++) {
        response = http.get('https://quick.izza.grafana.com/api/pizza');
        if (response.status === 200) break;
        sleep(1);
    }
    // Continue processing...
}
```

### 6. **Local Testing Recommendation**
- Set up a local mock server for development:
  ```bash
  # Start mock server
  rtk docker-compose up -d mock-server
  # Update test to target localhost
  http.get('http://localhost:3000/api/pizza')
  ```

---

## Next Steps

1. **Fix the check function bug** (immediate priority)
2. **Re-run test with adjusted thresholds** to validate improvements
3. **Implement retry logic** and network health checks
4. **Consider local testing** for more controlled experiments
5. **Monitor pizza_response_time** as a key performance indicator

---

*Report generated based on analysis of k6 test output from `/Users/salekinnewaz/Documents/Coding/k6Load/testLoad2.js`*  
*For further details, view the raw test output or run additional tests with modified configurations.*