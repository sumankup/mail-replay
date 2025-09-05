// Feature test script for MailMuse AI with SQLite
const http = require('http');

// Configuration
const config = {
  host: 'localhost',
  port: 3001,
  credentials: {
    email: 'test@example.com',
    password: 'Password123!'
  }
};

// Store auth token
let authToken = null;

// Helper function to make HTTP requests
function makeRequest(options, postData = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        try {
          const parsedData = JSON.parse(data);
          resolve({ statusCode: res.statusCode, data: parsedData });
        } catch (e) {
          reject(new Error(`Failed to parse response: ${e.message}`));
        }
      });
    });
    
    req.on('error', (error) => {
      reject(error);
    });
    
    if (postData) {
      req.write(JSON.stringify(postData));
    }
    
    req.end();
  });
}

// Test functions
async function testHealthEndpoint() {
  console.log('\n🔍 Testing Health Endpoint...');
  
  try {
    const response = await makeRequest({
      host: config.host,
      port: config.port,
      path: '/api/health',
      method: 'GET'
    });
    
    console.log(`✅ Health Endpoint: ${response.statusCode === 200 ? 'PASSED' : 'FAILED'}`);
    console.log(`   Database Type: ${response.data.database.type}`);
    console.log(`   Sequelize Connected: ${response.data.database.sequelize_connected}`);
    return true;
  } catch (error) {
    console.log(`❌ Health Endpoint: FAILED - ${error.message}`);
    return false;
  }
}

async function testAuthentication() {
  console.log('\n🔍 Testing Authentication...');
  
  try {
    const response = await makeRequest({
      host: config.host,
      port: config.port,
      path: '/api/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    }, config.credentials);
    
    if (response.statusCode === 200 && response.data.token) {
      authToken = response.data.token;
      console.log('✅ Authentication: PASSED');
      console.log(`   User ID: ${response.data.user.dataValues.id}`);
      console.log(`   Email: ${response.data.user.dataValues.email}`);
      console.log(`   Subscription: ${response.data.user.dataValues.subscription_plan}`);
      return true;
    } else {
      console.log(`❌ Authentication: FAILED - ${JSON.stringify(response.data)}`);
      return false;
    }
  } catch (error) {
    console.log(`❌ Authentication: FAILED - ${error.message}`);
    return false;
  }
}

async function testUserProfile() {
  console.log('\n🔍 Testing User Profile...');
  
  if (!authToken) {
    console.log('❌ User Profile: FAILED - No auth token available');
    return false;
  }
  
  try {
    const response = await makeRequest({
      host: config.host,
      port: config.port,
      path: '/api/users/profile',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    
    console.log(`✅ User Profile: ${response.statusCode === 200 ? 'PASSED' : 'FAILED'}`);
    console.log(`   Email: ${response.data.user.email}`);
    console.log(`   Name: ${response.data.user.first_name} ${response.data.user.last_name}`);
    return true;
  } catch (error) {
    console.log(`❌ User Profile: FAILED - ${error.message}`);
    return false;
  }
}

async function testTones() {
  console.log('\n🔍 Testing Tones Endpoint...');
  
  if (!authToken) {
    console.log('❌ Tones Endpoint: FAILED - No auth token available');
    return false;
  }
  
  try {
    const response = await makeRequest({
      host: config.host,
      port: config.port,
      path: '/api/tones',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });
    
    console.log(`✅ Tones Endpoint: ${response.statusCode === 200 ? 'PASSED' : 'FAILED'}`);
    console.log(`   Default Tones Count: ${response.data.default_tones.length}`);
    console.log(`   Custom Tones Count: ${response.data.custom_tones.length}`);
    return true;
  } catch (error) {
    console.log(`❌ Tones Endpoint: FAILED - ${error.message}`);
    return false;
  }
}

// Helper function to wait
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Main test function
async function runTests() {
  console.log('🚀 Starting MailMuse AI Feature Tests with SQLite');
  console.log('==============================================');
  
  const results = {
    health: await testHealthEndpoint()
  };
  
  // Add delay between requests to avoid rate limiting
  await sleep(2000);
  
  results.auth = await testAuthentication();
  
  // Only run these tests if authentication passed
  if (results.auth) {
    await sleep(2000);
    results.profile = await testUserProfile();
    
    await sleep(2000);
    results.tones = await testTones();
  }
  
  // Summary
  console.log('\n📊 Test Summary');
  console.log('=============');
  Object.entries(results).forEach(([test, passed]) => {
    console.log(`${passed ? '✅' : '❌'} ${test.charAt(0).toUpperCase() + test.slice(1)}: ${passed ? 'PASSED' : 'FAILED'}`);
  });
  
  const passedCount = Object.values(results).filter(Boolean).length;
  const totalCount = Object.values(results).length;
  
  console.log(`\n${passedCount}/${totalCount} tests passed (${Math.round(passedCount/totalCount*100)}%)`);
}

// Run the tests
runTests();