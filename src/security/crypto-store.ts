// src/security/crypto-store.ts
// AES-256-GCM symmetric encryption for audit excerpts and sensitive detail payloads.
// Key derived from AURUM_MASTER_KEY via scrypt; each call generates a fresh IV.

import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_BYTES = 12;   // 96-bit IV — GCM recommended
const TAG_BYTES = 16;
const SALT = 'aurum-crypto-store-v1';

function deriveKey(masterKey: string): Buffer {
  return scryptSync(masterKey, SALT, 32);
}

export interface EncryptedBlob {
  iv: string;      // hex
  tag: string;     // hex
  data: string;    // hex
}

export function encryptExcerpt(plaintext: string, masterKey: string): EncryptedBlob {
  const key = deriveKey(masterKey);
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    iv: iv.toString('hex'),
    tag: tag.toString('hex'),
    data: encrypted.toString('hex'),
  };
}

export function encryptDetail(payload: unknown, masterKey: string): EncryptedBlob {
  return encryptExcerpt(JSON.stringify(payload), masterKey);
}

export function decryptExcerpt(blob: EncryptedBlob, masterKey: string): string {
  const key = deriveKey(masterKey);
  const iv = Buffer.from(blob.iv, 'hex');
  const tag = Buffer.from(blob.tag, 'hex');
  const data = Buffer.from(blob.data, 'hex');
  const decipher = createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
}

export function decryptDetail<T = unknown>(blob: EncryptedBlob, masterKey: string): T {
  return JSON.parse(decryptExcerpt(blob, masterKey)) as T;
}
