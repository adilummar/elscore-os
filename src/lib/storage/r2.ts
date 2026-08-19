import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3'

/**
 * Cloudflare R2 storage client (S3-compatible).
 * Free tier: 10 GB storage, 1M writes, 10M reads per month. No egress fees.
 *
 * Required env vars:
 *   R2_ACCOUNT_ID       — Cloudflare account ID
 *   R2_ACCESS_KEY_ID    — R2 API token Access Key ID
 *   R2_SECRET_ACCESS_KEY — R2 API token Secret Access Key
 *   R2_BUCKET_NAME      — Bucket name (e.g. elscore-uploads)
 *   R2_PUBLIC_URL       — Public bucket URL (e.g. https://pub-xxx.r2.dev) or custom domain
 */
function createR2Client(): S3Client {
  const accountId = process.env.R2_ACCOUNT_ID
  if (!accountId) throw new Error('R2_ACCOUNT_ID environment variable is not set.')

  return new S3Client({
    region: 'auto',
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID ?? '',
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY ?? '',
    },
  })
}

/**
 * Uploads a file buffer to R2 and returns its public URL.
 *
 * @param storagePath - Key in the bucket, e.g. "leads/abc123/1234567890_file.pdf"
 * @param buffer      - File contents as a Buffer
 * @param contentType - MIME type, e.g. "application/pdf"
 * @returns Public URL to access the file
 */
export async function uploadToR2(
  storagePath: string,
  buffer: Buffer,
  contentType: string
): Promise<string> {
  const client = createR2Client()
  const bucket = process.env.R2_BUCKET_NAME ?? 'elscore-uploads'

  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: storagePath,
      Body: buffer,
      ContentType: contentType,
    })
  )

  const publicUrl = process.env.R2_PUBLIC_URL ?? ''
  return `${publicUrl}/${storagePath}`
}

/**
 * Deletes a file from R2 by its storage path (key).
 * Non-throwing: logs errors but does not bubble them up.
 */
export async function deleteFromR2(storagePath: string): Promise<void> {
  try {
    const client = createR2Client()
    const bucket = process.env.R2_BUCKET_NAME ?? 'elscore-uploads'

    await client.send(
      new DeleteObjectCommand({
        Bucket: bucket,
        Key: storagePath,
      })
    )
  } catch (err: any) {
    console.error('[R2] Failed to delete object:', storagePath, err.message)
  }
}
