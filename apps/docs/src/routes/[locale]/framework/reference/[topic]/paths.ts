import type { Paths } from '@k8ordo/framework';

import { referenceTopicsOf } from '../../../../../data/references';

const paths: Paths<'/:locale/framework/reference/:topic'> = () =>
  referenceTopicsOf('@k8ordo/framework');

export default paths;
