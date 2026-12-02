import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import Routes from './routes/index.routes';

dotenv.config();
const app = express();
const path = require("path");
/**  public folder  static serve for images and other files */
app.use(express.static(path.join(__dirname, "public")));
app.use(cors());
app.use(express.json());

app.use('/api', Routes);

export default app;

