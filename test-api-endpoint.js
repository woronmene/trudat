// Test the actual API endpoint
const fetch = require('node-fetch');

async function testAPIEndpoint() {
  try {
    console.log('=== TESTING API ENDPOINT ===\n');

    // Test the listings API
    const response = await fetch('http://localhost:3000/api/marketplace/listings');
    
    console.log(`Status: ${response.status}`);
    console.log(`Headers:`, Object.fromEntries(response.headers.entries()));
    
    if (response.ok) {
      const data = await response.json();
      console.log('\n✅ API Response:');
      console.log(`  Total: ${data.total}`);
      console.log(`  Listings: ${data.listings.length}`);
      
      if (data.listings.length > 0) {
        data.listings.forEach((listing, i) => {
          console.log(`  ${i + 1}. ${listing.poll?.title || 'No title'} (${listing.status})`);
        });
      } else {
        console.log('  No listings found');
      }
    } else {
      const errorText = await response.text();
      console.log(`❌ API Error: ${errorText}`);
    }

  } catch (error) {
    console.error('Error:', error.message);
  }
}

testAPIEndpoint();
