import type { Paths } from '@k8ordo/framework';

import { referenceTopicsOf } from '../../../../../data/references';

const paths: Paths<'/:locale/field/reference/:topic'> = () =>
  referenceTopicsOf('@k8ordo/field');

export default paths;
