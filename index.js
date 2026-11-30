const express = require('express');
const app = express();

app.use(express.json());

app.post('/api/name', (req, res) => {
  const { instructor, password } = req.body ?? {};
  const secret = process.env.ASSIGNMENT_PASSWORD;

  // If the env var is missing, reject everything (otherwise undefined === undefined would let a request through)
  if (!secret || instructor !== 'Will' || password !== secret) {
    return res.status(401).type('text').send('Unauthorized');
  }
  res.type('text').send('Cristian Khawam');
});

// Render sets PORT and handles HTTPS in front of the app; 3000 is for local testing
app.listen(process.env.PORT || 3000, () => console.log('Server ready'));
