'use client';

export function Bytes({ value }: { readonly value: Uint8Array }) {
  return <p>{value.join(' ')}</p>;
}
