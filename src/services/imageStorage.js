const crypto = require('crypto');
const sharp = require('sharp');
const { S3Client, PutObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const dotenv = require('dotenv');

dotenv.config();

const s3 = new S3Client({ region: process.env.AWS_REGION });
const Bucket = process.env.S3_BUCKET;

async function uploadCharacterImage(buffer) {
    let processed;
    try{
        processed = await sharp(buffer)
            .rotate()
            .resize(512, 512, { fit: 'cover' })
            .webp({ quality: 80 })
            .toBuffer();        
    }
    catch(err){
        err.status = 400;
        console.error('Error processing image:', err);
        throw new Error('Failed to process image');
    }

    const key = `characters/${crypto.randomUUID()}.webp`;

    await s3.send(new PutObjectCommand({
        Bucket,
        Key: key,
        Body: processed,
        ContentType: 'image/webp'
    }));
    
    return key;
}

async function deleteImage(key) {
    if (!key) return;

    try {
        await s3.send(new DeleteObjectCommand({
            Bucket,
            Key: key
        }));
    } catch (err) {
        console.error('Error deleting image from S3:', err);
        throw new Error('Failed to delete image from storage');
    }
}

module.exports = {
    uploadCharacterImage,
    deleteImage
};