# Performance Testing Guide

## Overview

This guide provides instructions for performance testing the MailMuse AI application to ensure it can handle expected load in production. Performance testing helps identify bottlenecks, optimize resource usage, and ensure a smooth user experience under various conditions.

## Tools

### 1. Artillery

Artillery is a modern, powerful load testing toolkit that can simulate various user scenarios.

```bash
# Install Artillery globally
npm install -g artillery

# Basic test
artillery quick --count 10 --num 20 http://localhost:3001/api/health
```

### 2. Apache JMeter

JMeter is a powerful Java-based load testing tool with a GUI for creating complex test plans.

### 3. k6

k6 is a developer-centric, code-based load testing tool:

```bash
# Install k6
# macOS: brew install k6
# Linux: follow instructions at https://k6.io/docs/getting-started/installation/

# Run a basic test
k6 run --vus 10 --duration 30s performance-test.js
```

## Test Scenarios

### 1. Basic API Endpoint Test

Create a file `api-test.js` for k6:

```javascript
import http from 'k6/http';
import { sleep, check } from 'k6';

export default function() {
  // Test health endpoint
  let healthRes = http.get('http://localhost:3001/api/health');
  check(healthRes, {
    'health status is 200': (r) => r.status === 200,
    'health response has database info': (r) => r.json().database !== undefined,
  });
  
  // Test tones endpoint
  let tonesRes = http.get('http://localhost:3001/api/tones');
  check(tonesRes, {
    'tones status is 200': (r) => r.status === 200,
    'tones response is an array': (r) => Array.isArray(r.json()),
  });
  
  sleep(1);
}
```

### 2. Authentication Load Test

Create a file `auth-test.js` for k6:

```javascript
import http from 'k6/http';
import { sleep, check } from 'k6';
import { randomString } from 'https://jslib.k6.io/k6-utils/1.2.0/index.js';

export default function() {
  // Register a new user with random credentials
  const email = `test.${randomString(8)}@example.com`;
  const password = randomString(12);
  
  const registerRes = http.post('http://localhost:3001/api/auth/register', JSON.stringify({
    email: email,
    password: password,
    name: 'Test User'
  }), {
    headers: { 'Content-Type': 'application/json' }
  });
  
  check(registerRes, {
    'register status is 201': (r) => r.status === 201,
  });
  
  // Login with the created user
  const loginRes = http.post('http://localhost:3001/api/auth/login', JSON.stringify({
    email: email,
    password: password
  }), {
    headers: { 'Content-Type': 'application/json' }
  });
  
  check(loginRes, {
    'login status is 200': (r) => r.status === 200,
    'login returns token': (r) => r.json().token !== undefined,
  });
  
  const token = loginRes.json().token;
  
  // Get user profile with token
  const profileRes = http.get('http://localhost:3001/api/users/profile', {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  
  check(profileRes, {
    'profile status is 200': (r) => r.status === 200,
    'profile has correct email': (r) => r.json().email === email,
  });
  
  sleep(1);
}
```

### 3. AI Generation Load Test

Create a file `ai-test.js` for k6:

```javascript
import http from 'k6/http';
import { sleep, check } from 'k6';

// First login to get a token
const loginRes = http.post('http://localhost:3001/api/auth/login', JSON.stringify({
  email: 'test@example.com',  // Use a pre-created test account
  password: 'testpassword123'
}), {
  headers: { 'Content-Type': 'application/json' }
});

const token = loginRes.json().token;

export default function() {
  // Generate email response
  const generateRes = http.post('http://localhost:3001/api/ai/generate', JSON.stringify({
    email: 'Hello, I would like to inquire about your services. Do you offer consulting?',
    tone: 'professional',
    length: 'medium'
  }), {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  
  check(generateRes, {
    'generate status is 200': (r) => r.status === 200,
    'response contains generated text': (r) => r.json().response !== undefined,
  });
  
  sleep(3);  // Longer sleep for AI generation
}
```

## Test Execution

### Basic Load Test

```bash
# Run with 10 virtual users for 30 seconds
k6 run --vus 10 --duration 30s api-test.js
```

### Ramp-up Test

```bash
# Start with 1 user, ramp up to 50 over 2 minutes
k6 run --vus 1 --stage 30s:10,30s:20,60s:50 api-test.js
```

### Stress Test

```bash
# Push the system to its limits
k6 run --vus 100 --duration 60s api-test.js
```

### Endurance Test

```bash
# Test with moderate load over a longer period
k6 run --vus 20 --duration 10m api-test.js
```

## Monitoring During Tests

### 1. Server Resources

Monitor CPU, memory, and disk I/O during tests:

```bash
# On Linux
top

# On macOS
activity monitor

# Or use htop for better visualization
htop
```

### 2. Database Performance

Monitor SQLite during tests:

```bash
# Check database size
du -h database.sqlite

# Monitor file I/O
lsof database.sqlite
```

### 3. Application Logs

Watch application logs for errors or warnings:

```bash
tail -f logs/combined.log
```

## Performance Metrics to Track

### 1. Response Time

- **Average Response Time**: Should be under 200ms for API endpoints
- **95th Percentile**: Should be under 500ms
- **Maximum Response Time**: Should be under 1000ms

### 2. Throughput

- **Requests per Second (RPS)**: Measure how many requests your system can handle
- **Target**: At least 50 RPS for API endpoints, 10 RPS for AI generation

### 3. Error Rate

- **Target**: Error rate should be below 1% under normal load
- **Stress Test**: Error rate should be below 5% at peak load

### 4. Resource Utilization

- **CPU Usage**: Should not exceed 80% sustained
- **Memory Usage**: Should not have continuous growth (memory leak)
- **Disk I/O**: Monitor for bottlenecks

## Performance Optimization Tips

### 1. Database Optimizations

- Ensure proper indexing on frequently queried columns
- Implement query caching for repeated queries
- Use the SQLite optimizations from SQLITE_OPTIMIZATION.md

### 2. API Optimizations

- Implement response caching for static or semi-static data
- Use pagination for large result sets
- Compress responses (gzip/deflate)

### 3. Server Optimizations

- Adjust Node.js memory limits if needed:
  ```bash
  NODE_OPTIONS="--max-old-space-size=4096" npm start
  ```
- Use clustering to utilize multiple CPU cores:
  ```javascript
  // In server.js
  const cluster = require('cluster');
  const numCPUs = require('os').cpus().length;
  
  if (cluster.isMaster) {
    console.log(`Master ${process.pid} is running`);
  
    // Fork workers
    for (let i = 0; i < numCPUs; i++) {
      cluster.fork();
    }
  
    cluster.on('exit', (worker) => {
      console.log(`Worker ${worker.process.pid} died`);
      cluster.fork(); // Replace the dead worker
    });
  } else {
    // Workers can share any TCP connection
    // In this case it is an HTTP server
    startServer();
    console.log(`Worker ${process.pid} started`);
  }
  ```

## Interpreting Results

### 1. Response Time Analysis

- **Increasing Response Time with Load**: Indicates scaling issues
- **Spikes in Response Time**: Look for resource contention
- **Consistent High Response Time**: Check for inefficient queries or code

### 2. Error Analysis

- **Connection Errors**: May indicate network issues or server overload
- **5xx Errors**: Server-side issues that need investigation
- **4xx Errors**: Client-side issues, possibly with the test script

### 3. Resource Bottlenecks

- **CPU at 100%**: Application is CPU-bound, consider optimization or scaling
- **High Memory Usage**: Possible memory leaks or inefficient data handling
- **Disk I/O Bottlenecks**: Consider faster storage or optimizing database access

## Conclusion

Regular performance testing is essential to ensure your application can handle expected load. By following this guide, you can identify and address performance bottlenecks before they affect users in production.

Recommended testing frequency:
- After significant code changes
- Before major releases
- Quarterly for baseline performance tracking

Remember that SQLite has limitations for high-concurrency workloads. If your performance tests indicate that SQLite is becoming a bottleneck under your expected production load, consider migrating to a client-server database system like PostgreSQL or MySQL.