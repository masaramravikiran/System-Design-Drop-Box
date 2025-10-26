import express from 'express';
import dotenv from 'dotenv';
import morgan from 'morgan';
import { Client } from 'minio';
import { v4 as uuidv4 } from 'uuid';

dotenv.config();
const app = express();
app.use(express.json());
app.use(morgan('dev'));

const MINIO_ENDPOINT = process.env.MINIO_ENDPOINT || 'http://minio:9000';
const MINIO_BUCKET = process.env.MINIO_BUCKET || 'files';
const MINIO_ACCESS_KEY = process.env.MINIO_ACCESS_KEY || 'minio';
const MINIO_SECRET_KEY = process.env.MINIO_SECRET_KEY || 'minio123';

// Note: minio npm client expects host, port, useSSL. For simplicity we'll parse endpoint.
const minioHost = new URL(MINIO_ENDPOINT);
const minio = new Client({
  endPoint: minioHost.hostname,
  port: parseInt(minioHost.port || 9000),
  useSSL: minioHost.protocol === 'https:',
  accessKey: MINIO_ACCESS_KEY,
  secretKey: MINIO_SECRET_KEY
});

// Initialize bucket (best-effort)
(async function ensureBucket(){
  try {
    const exists = await minio.bucketExists(MINIO_BUCKET);
    if(!exists) await minio.makeBucket(MINIO_BUCKET);
    console.log('MinIO bucket ready', MINIO_BUCKET);
  } catch (err) {
    console.warn('MinIO init warning:', err.message || err);
  }
})();

app.post('/presign', async (req, res) => {
  // client sends filename; server returns presigned PUT URL
  const { filename } = req.body;
  if(!filename) return res.status(400).json({ error: 'filename required' });
  const objectName = uuidv4() + "_" + filename.replace(/\s+/g,'_');
  try {
    const url = await minio.presignedPutObject(MINIO_BUCKET, objectName, 24*60*60);
    return res.json({ uploadUrl: url, objectName });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.get('/download/:object', async (req, res) => {
  const object = req.params.object;
  try {
    const url = await minio.presignedGetObject(MINIO_BUCKET, object, 24*60*60);
    return res.json({ url });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

app.get('/health', (req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`File service running on port ${PORT}`));
