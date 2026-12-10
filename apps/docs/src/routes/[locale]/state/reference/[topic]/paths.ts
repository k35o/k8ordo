import type { Paths } from '@k8ordo/framework';

import { referenceTopicsOf } from '../../../../../data/references';

const paths: Paths<'/:locale/state/reference/:topic'> = () =>
  referenceTopicsOf('@k8ordo/state');

export default paths;
