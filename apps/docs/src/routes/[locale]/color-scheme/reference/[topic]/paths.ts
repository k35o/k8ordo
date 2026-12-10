import type { Paths } from '@k8ordo/framework';

import { referenceTopicsOf } from '../../../../../data/references';

const paths: Paths<'/:locale/color-scheme/reference/:topic'> = () =>
  referenceTopicsOf('@k8ordo/color-scheme');

export default paths;
