import type { Paths } from '@k8ordo/framework';

import { referenceTopicsOf } from '../../../../../data/references';

const paths: Paths<'/:locale/effects/reference/:topic'> = () =>
  referenceTopicsOf('@k8ordo/effects');

export default paths;
