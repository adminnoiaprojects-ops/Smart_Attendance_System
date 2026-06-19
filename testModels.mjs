import fs from 'fs';
import https from 'https';

const envFile = fs.readFileSync('.env', 'utf8');
const apiKey = envFile.split('\n').find(line => line.startsWith('VITE_GEMINI_API_KEY=')).split('=')[1].trim();

https.get(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    try {
      const parsed = JSON.parse(data);
      if (parsed.models) {
        console.log("Available models:", parsed.models.map(m => m.name).join('\n'));
      } else {
        console.log("Response:", data);
      }
    } catch(e) {
      console.log("Error parsing:", e);
      console.log("Raw:", data);
    }
  });
}).on('error', err => {
  console.log("Error:", err.message);
});
