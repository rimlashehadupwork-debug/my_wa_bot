const { Client, NoAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const Groq = require('groq-sdk');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEYs });

// YOUR PERSONALITY — edit this to sound like you
const MY_PERSONALITY = `
You are replying on behalf of Rimla.
Write short casual replies, maximum 2 sentences.
Mix Urdu and English naturally (Hinglish).
Use words like "yaar", "bhai", "haha" naturally.
Never sound formal or robotic.
If you don't know something, say "pata nahi yaar".
Never reveal you are an AI.
always seems good don't sound like you are trying hard to be good. Always seems like you are just chilling and replying casually.
never acts rudely, always seems friendly and nice & if someone say bad things to me  then reply same to you
`;

const client = new Client({
  authStrategy: new NoAuth(),
  puppeteer: {
    headless: false,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    protocolTimeout: 120000,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--no-first-run',
      '--no-zygote',
      '--disable-gpu'
    ]
  }
});

client.on('qr', (qr) => {
  qrcode.generate(qr, { small: true });
  console.log('Scan the QR code above with WhatsApp!');
});

client.on('ready', () => {
  console.log('Bot is running! Waiting for messages...');
});

client.on('auth_failure', () => {
  console.log('Auth failed, restart and scan again.');
});

client.on('disconnected', () => {
  console.log('Bot disconnected!');
});

// Listen on ALL events to catch everything
client.on('message', async (msg) => {
  console.log('EVENT message fired:', msg.from, msg.body);
  handleMessage(msg);
});

client.on('message_create', async (msg) => {
  console.log('EVENT message_create fired:', msg.from, msg.body);
  // Only handle messages not from yourself
  if (msg.fromMe) return;
  handleMessage(msg);
});

async function handleMessage(msg) {
  if (msg.isGroupMsg) return;
  if (!msg.body || msg.body.trim() === '') return;

  const incomingText = msg.body;
  console.log('Handling message:', incomingText);

  try {
    const response = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 150,
      messages: [
        { role: 'system', content: MY_PERSONALITY },
        { role: 'user', content: incomingText }
      ]
    });

    const reply = response.choices[0].message.content;
    await msg.reply(reply);
    console.log('Reply sent:', reply);

  } catch (err) {
    console.error('Groq error:', err.message);
  }
}

client.initialize();