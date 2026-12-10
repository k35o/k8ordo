import type { Paths } from '@k8ordo/framework';

import { referenceTopicsOf } from '../../../../../data/references';

const paths: Paths<'/:locale/i18n/reference/:topic'> = () =>
  referenceTopicsOf('@k8ordo/i18n');

export default paths;
