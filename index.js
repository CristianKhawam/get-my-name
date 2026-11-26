const express = require('express');
const app = express();

app.get('/', (req, res) => res.send('Cristian Khawam'));

// Render pone el puerto en PORT y se encarga del HTTPS; 3000 es para probar en local
app.listen(process.env.PORT || 3000, () => console.log('Servidor listo'));
