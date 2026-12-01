const express = require('express');
const app = express();

app.use(express.json());

app.get('/', (req, res) => {
  res.send('Metro Pairs Feedback Server is running!');
});

app.post('/api/feedback', async (req, res) => {
  const { category, title, details, contact, deviceInfo } = req.body;

  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }

  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
  if (!webhookUrl) {
    return res.status(500).json({ error: 'Discord webhook is not configured' });
  }

  let embedColor = 3447003;
  if (category && category.toLowerCase().includes('bug')) {
    embedColor = 15158332;
  } else if (category && category.toLowerCase().includes('idea')) {
    embedColor = 15844367;
  }

  const discordPayload = {
    username: 'Metro Pairs Feedback Hub',
    embeds: [
      {
        title: `[${category || 'Feedback'}] ${title}`,
        description: details || '*No additional details provided.*',
        color: embedColor,
        fields: [
          {
            name: 'From',
            value: contact || 'Anonymous',
            inline: true
          },
          {
            name: 'Device Info',
            value: deviceInfo || 'Not included',
            inline: true
          }
        ],
        timestamp: new Date().toISOString()
      }
    ]
  };

  try {
    const discordRes = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(discordPayload)
    });

    if (!discordRes.ok) {
      throw new Error(`Discord returned status ${discordRes.status}`);
    }

    res.status(200).json({ success: true });
  } catch (err) {
    console.error('Error sending to Discord:', err);
    res.status(500).json({ error: 'Failed to forward feedback' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});