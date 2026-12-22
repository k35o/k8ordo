export default function LongPage() {
  return (
    <ol>
      {Array.from({ length: 400 }, (_, index) => (
        <li key={index}>{`${String(index)}行目の本文`}</li>
      ))}
    </ol>
  );
}
