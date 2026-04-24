const fetch = require('node-fetch');

async function testSSE() {
  // simulate stream decoding logic
  const chunks = [
    Buffer.from('data: {"text":"Hello "}\n\n'),
    Buffer.from('data: {"text":"world"}\n\n'),
    Buffer.from('data: [DONE]\n\n')
  ];
  
  const decoder = new TextDecoder('utf-8');
  let content = "";
  
  for (const value of chunks) {
    const chunk = decoder.decode(value, { stream: true });
    const lines = chunk.split('\n');

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const dataStr = line.replace('data: ', '').trim();
        if (dataStr === '[DONE]') {
          console.log("DONE");
          break;
        }

        try {
          const parsed = JSON.parse(dataStr);
          if (parsed.text) {
            content += parsed.text;
          }
        } catch (e) {
          console.error("Parse error:", dataStr);
        }
      }
    }
  }
  
  console.log("Content:", content);
}
testSSE();
