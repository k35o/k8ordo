import type { Paths } from '@k8ordo/framework';

import { referenceTopicsOf } from '../../../../../data/references';

const paths: Paths<'/:locale/ui/reference/:topic'> = () =>
  referenceTopicsOf('@k8ordo/ui');

export default paths;
