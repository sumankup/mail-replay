// Simple performance test for the health endpoint
const http = require('http');
const { performance } = require('perf_hooks');

// Configuration
const config = {
  host: 'localhost',
  port: 3001,
  path: '/api/health',
  method: 'GET',
  concurrentUsers: 10,
  requestsPerUser: 10,
  delayBetweenRequests: 100 // ms
};

// Results tracking
let completedRequests = 0;
let successfulRequests = 0;
let failedRequests = 0;
let totalResponseTime = 0;
let minResponseTime = Number.MAX_SAFE_INTEGER;
let maxResponseTime = 0;
let responseTimes = [];

// Function to make a single request
function makeRequest() {
  const startTime = performance.now();
  
  const req = http.request({
    host: config.host,
    port: config.port,
    path: config.path,
    method: config.method
  }, (res) => {
    let data = '';
    
    res.on('data', (chunk) => {
      data += chunk;
    });
    
    res.on('end', () => {
      const endTime = performance.now();
      const responseTime = endTime - startTime;
      
      // Update statistics
      completedRequests++;
      if (res.statusCode === 200) {
        successfulRequests++;
      } else {
        failedRequests++;
      }
      
      totalResponseTime += responseTime;
      minResponseTime = Math.min(minResponseTime, responseTime);
      maxResponseTime = Math.max(maxResponseTime, responseTime);
      responseTimes.push(responseTime);
      
      checkCompletion();
    });
  });
  
  req.on('error', (error) => {
    console.error(`Request error: ${error.message}`);
    completedRequests++;
    failedRequests++;
    checkCompletion();
  });
  
  req.end();
}

// Function to simulate a user making multiple requests
function simulateUser(userId) {
  let requestCount = 0;
  
  function makeNextRequest() {
    if (requestCount < config.requestsPerUser) {
      makeRequest();
      requestCount++;
      setTimeout(makeNextRequest, config.delayBetweenRequests);
    }
  }
  
  makeNextRequest();
}

// Function to check if all requests are completed
function checkCompletion() {
  const totalExpectedRequests = config.concurrentUsers * config.requestsPerUser;
  
  if (completedRequests === totalExpectedRequests) {
    // Calculate statistics
    const avgResponseTime = totalResponseTime / completedRequests;
    
    // Sort response times for percentile calculations
    responseTimes.sort((a, b) => a - b);
    
    // Calculate 95th percentile
    const p95Index = Math.floor(responseTimes.length * 0.95);
    const p95 = responseTimes[p95Index];
    
    // Print results
    console.log('\nPerformance Test Results:');
    console.log('------------------------');
    console.log(`Total Requests: ${completedRequests}`);
    console.log(`Successful Requests: ${successfulRequests}`);
    console.log(`Failed Requests: ${failedRequests}`);
    console.log(`Success Rate: ${(successfulRequests / completedRequests * 100).toFixed(2)}%`);
    console.log('\nResponse Time Statistics:');
    console.log(`Average: ${avgResponseTime.toFixed(2)} ms`);
    console.log(`Minimum: ${minResponseTime.toFixed(2)} ms`);
    console.log(`Maximum: ${maxResponseTime.toFixed(2)} ms`);
    console.log(`95th Percentile: ${p95.toFixed(2)} ms`);
    
    // Calculate requests per second
    const totalDuration = maxResponseTime;
    const requestsPerSecond = (completedRequests / (totalDuration / 1000)).toFixed(2);
    console.log(`\nRequests per second: ${requestsPerSecond}`);
  }
}

// Start the test
console.log(`Starting performance test with ${config.concurrentUsers} concurrent users, each making ${config.requestsPerUser} requests...`);
console.log(`Target: ${config.method} ${config.host}:${config.port}${config.path}\n`);

// Start simulating users
for (let i = 0; i < config.concurrentUsers; i++) {
  simulateUser(i);
}