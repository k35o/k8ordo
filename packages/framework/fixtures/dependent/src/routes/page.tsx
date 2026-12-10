import { readVisits } from 'reads-visits';

export default function DependentPage() {
  return <h1>{`visits:${readVisits()}`}</h1>;
}
