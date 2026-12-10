import type { Paths } from '@k8ordo/framework';

import { referenceTopicsOf } from '../../../../../data/references';

const paths: Paths<'/:locale/lint/reference/:topic'> = () =>
  referenceTopicsOf('@k8ordo/lint');

export default paths;
