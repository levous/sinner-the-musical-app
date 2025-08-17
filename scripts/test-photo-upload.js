/**
 * Simple test script for photo upload endpoint
 * Run this after starting the Firebase emulators
 */

const FormData = require('form-data');
const fs = require('fs');
const path = require('path');
const fetch = require('node-fetch');

// Create a simple test image
async function createTestImage() {
  const testImagePath = path.join(__dirname, 'test-image.jpg');
  
  // Create a small test JPEG file if it doesn't exist
  if (!fs.existsSync(testImagePath)) {
    // Simple 1x1 pixel JPEG (base64)
    const testImageBuffer = Buffer.from('/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/2wBDAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwA/gAA=', 'base64');
    fs.writeFileSync(testImagePath, testImageBuffer);
  }
  
  return testImagePath;
}

async function testPhotoUpload() {
  try {
    console.log('🧪 Testing photo upload endpoint...');
    
    // Create test image
    const testImagePath = await createTestImage();
    console.log(`📷 Created test image: ${testImagePath}`);
    
    // Create form data
    const form = new FormData();
    form.append('photo', fs.createReadStream(testImagePath));
    form.append('caption', 'Test photo uploaded via script');
    
    // Mock authentication token (you'll need to get a real token for actual testing)
    const mockToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test.token';
    
    const response = await fetch('http://localhost:5001/sinnerthemusical/us-central1/api/photos/upload', {
      method: 'POST',
      body: form,
      headers: {
        'Authorization': `Bearer ${mockToken}`,
        ...form.getHeaders()
      }
    });
    
    const result = await response.json();
    
    console.log('📊 Response status:', response.status);
    console.log('📊 Response body:', JSON.stringify(result, null, 2));
    
    if (response.ok) {
      console.log('✅ Photo upload test passed!');
    } else {
      console.log('❌ Photo upload test failed!');
    }
    
  } catch (error) {
    console.error('💥 Error testing photo upload:', error.message);
  }
}

// Check if script is run directly
if (require.main === module) {
  testPhotoUpload()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('💥 Test failed:', error);
      process.exit(1);
    });
}

module.exports = { testPhotoUpload };