import { describe, it, expect, beforeEach } from 'vitest';
import { encryptToken, decryptToken } from './crypto';

describe('AES-256-GCM Token Encryption', () => {
  beforeEach(() => {
    process.env.ENCRYPTION_KEY = 'a'.repeat(64);
  });

  it('encrypts and decrypts a token round-trip', () => {
    const original = 'hevy_access_token_12345';
    const encrypted = encryptToken(original);

    expect(encrypted).not.toBe(original);
    expect(encrypted.split(':')).toHaveLength(3);
    expect(decryptToken(encrypted)).toBe(original);
  });

  it('fails if the encrypted payload is tampered with', () => {
    const encrypted = encryptToken('secret_token');
    const [iv, tag, data] = encrypted.split(':');
    const tampered = `${iv}:${tag}:ff${data.slice(2)}`;

    expect(() => decryptToken(tampered)).toThrow();
  });
});