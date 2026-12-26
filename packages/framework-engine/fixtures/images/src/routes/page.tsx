import { Photo } from '../components/photo';
import photo from '../photo.png?img';

export default function Home() {
  return (
    <>
      <img {...photo} alt="from the server" sizes="50vw" />
      <Photo />
    </>
  );
}
