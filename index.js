const express = require('express');
const app = express();

app.use(express.json());

app.post('/api/name', (req, res) => {
  const { instructor, password } = req.body ?? {};
  const secret = process.env.ASSIGNMENT_PASSWORD;

  // Si falta la variable en Render, rechaza todo (si no, undefined === undefined dejaría pasar)
  if (!secret || instructor !== 'Will' || password !== secret) {
    return res.status(401).type('text').send('Unauthorized');
  }
  res.type('text').send('Cristian Khawam');
});

// Render pone el puerto en PORT y se encarga del HTTPS; 3000 es para probar en local
app.listen(process.env.PORT || 3000, () => console.log('Servidor listo'));
