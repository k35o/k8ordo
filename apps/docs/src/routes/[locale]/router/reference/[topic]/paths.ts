import type { Paths } from '@k8ordo/framework';

import { referenceTopicsOf } from '../../../../../data/references';

const paths: Paths<'/:locale/router/reference/:topic'> = () =>
  referenceTopicsOf('@k8ordo/router');

export default paths;
