const { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const path = require('path');

const s3 = new S3Client({
  endpoint: process.env.S3_ENDPOINT,
  region: process.env.S3_REGION,
  credentials: { accessKeyId: process.env.S3_ACCESS_KEY, secretAccessKey: process.env.S3_SECRET_KEY },
  forcePathStyle: true // Для MinIO / локальных S3
});

exports.uploadToS3 = async (buffer, fileName, mimetype) => {
  const key = `tracks/${Date.now()}-${path.basename(fileName)}`;
  await s3.send(new PutObjectCommand({ Bucket: process.env.S3_BUCKET, Key: key, Body: buffer, ContentType: mimetype }));
  return key;
};

exports.deleteFromS3 = async (key) => {
  await s3.send(new DeleteObjectCommand({ Bucket: process.env.S3_BUCKET, Key: key }));
};

exports.getStreamUrl = async (key) => {
  const cmd = new GetObjectCommand({ Bucket: process.env.S3_BUCKET, Key: key });
  return await getSignedUrl(s3, cmd, { expiresIn: 900 }); // 15 мин
};