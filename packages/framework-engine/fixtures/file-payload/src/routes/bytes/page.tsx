import { Bytes } from '../../components/bytes';

// 長い文字列を 1 つ置くと、React はそれだけを 1 つの塊にして切らない。塊（4096
// バイト）より短い行を並べて、境目を文字の途中にも来させる
async function Row({ at }: { readonly at: number }) {
  await Promise.resolve();
  return (
    <li>
      {'本文'.repeat(500)}
      {at % 3 === 0 && <Bytes value={new Uint8Array([0xff, at, 0xe3])} />}
    </li>
  );
}

export default function BytesPage() {
  return (
    <ol>
      {Array.from({ length: 60 }, (_, index) => (
        <Row key={index} at={index} />
      ))}
    </ol>
  );
}
