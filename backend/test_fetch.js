const fetch = require('node-fetch');

async function testFetch() {
  try {
    const res = await fetch('http://localhost:5000/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer mock_123'
      },
      body: JSON.stringify({ messages: [{role: 'user', content: 'hello'}], modelProvider: 'claude' })
    });
    
    console.log("Status:", res.status);
    
    if (res.ok) {
        const reader = res.body; 
        reader.on('data', chunk => {
            console.log("CHUNK:", chunk.toString());
        });
        reader.on('end', () => console.log("ENDED"));
    } else {
        console.log("Error:", await res.text());
    }
  } catch(e) {
      console.error("Fetch Exception:", e);
  }
}
testFetch();
