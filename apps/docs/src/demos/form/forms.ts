import { field } from '@k8ordo/field';
import { defineForm } from '@k8ordo/form';

export const talkForm = defineForm({
  fields: {
    title: field.string({ required: true, maxLength: 20 }),
    email: field.email({ required: true }),
  },
});
