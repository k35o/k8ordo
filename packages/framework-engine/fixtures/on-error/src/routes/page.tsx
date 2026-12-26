import { save } from '../lib/save';

export default function HomePage() {
  return (
    <form action={save}>
      <button type="submit">save</button>
    </form>
  );
}
