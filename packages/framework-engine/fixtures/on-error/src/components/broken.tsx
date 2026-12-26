'use client';

export function Broken(): never {
  throw new Error('the client component failed');
}
