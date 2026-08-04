const express = require('express');
const bodyParser = require('body-parser');
const { qualifyLead } = require('./qualifier');

const app = express();
app.use(bodyParser.json());

app.post('/webhook', async (req, res) => {
  const payload = req.body || {};
  try {
    // Basic extraction for WATI-style payloads
    const message = (payload.messages && payload.messages[0]) || payload.message || payload;
    const from = message.from || payload.from || 'unknown';
    const text = (message.text && message.text.body) || message.body || message.message || '';

    const lead = await qualifyLead({ from, text, raw: payload });

    // Return structured JSON for n8n
    res.json({ success: true, lead });
  } catch (err) {
    console.error('Webhook error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/', (req, res) => res.send('WhatsApp Agent running'));

const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`WhatsApp Agent listening on ${port}`));
