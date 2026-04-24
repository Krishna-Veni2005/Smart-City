const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const aiRouter = require('./routes/ai');
const paymentRouter = require('./routes/payment');
const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

app.use('/api/chat', aiRouter);
app.use('/api/payment', paymentRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'SmartHub Backend Running' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
