import tiles from '../../../images/tiles.png?img';

export default function GuidePage() {
  return (
    <>
      <meta content="noindex" name="robots" />
      <h1 data-testid="title">guide</h1>
      <img {...tiles} alt="coloured tiles" sizes="100vw" />
    </>
  );
}
