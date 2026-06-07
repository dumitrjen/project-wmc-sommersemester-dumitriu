#!/usr/bin/env node
// Quick test script to debug the token issue

const API_BASE_URL = 'http://localhost:3000/api';

async function testFlow() {
  console.log('🔍 Testing FitTrackAI API flow...\n');

  try {
    // 1. Test health
    console.log('1️⃣  Testing health endpoint...');
    let res = await fetch(`${API_BASE_URL}/health`);
    let data = await res.json();
    console.log('✅ Health:', data, '\n');

    // 2. Signup
    console.log('2️⃣  Signing up test user...');
    res = await fetch(`${API_BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'testuser', email: 'test@example.com', password: 'password123' })
    });
    data = await res.json();
    console.log('Status:', res.status);
    console.log('Response:', data, '\n');

    // 3. Login
    console.log('3️⃣  Logging in...');
    res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@example.com', password: 'password123' })
    });
    data = await res.json();
    console.log('Status:', res.status);
    console.log('Response:', data);
    
    if (res.status !== 200) {
      console.log('❌ Login failed!\n');
      return;
    }
    
    const token = data.token;
    console.log('✅ Token received:', token.substring(0, 40) + '...\n');

    // 4. Try to get training plans with token
    console.log('4️⃣  Getting training plans with token...');
    res = await fetch(`${API_BASE_URL}/training-plans`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });
    data = await res.json();
    console.log('Status:', res.status);
    console.log('Response:', data, '\n');

    if (res.status === 200) {
      console.log('✅ Success! Token verification works.\n');
    } else {
      console.log('❌ Token verification failed!\n');
      console.log('Full token:', token);
      console.log('Decoded payload:', JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString()));
    }

  } catch (error) {
    console.error('Error:', error.message);
  }
}

testFlow();
