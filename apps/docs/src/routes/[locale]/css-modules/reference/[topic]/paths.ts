import type { Paths } from '@k8ordo/framework';

import { referenceTopicsOf } from '../../../../../data/references';

const paths: Paths<'/:locale/css-modules/reference/:topic'> = () =>
  referenceTopicsOf('@k8ordo/css-modules');

export default paths;
