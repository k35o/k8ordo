import { prepareForm } from '@k8ordo/form/server';
import { Heading, Stack } from '@k8ordo/ui';

import { ContactForm } from '../../../components/contact-form';
import { locales } from '../../../i18n';
import { sendContact } from '../../../lib/contact-actions';
import { contactForm } from '../../../lib/contact-definition';
import { title } from '../../../messages/contact';

export default function ContactPage() {
  return (
    <Stack direction="column" gap="lg">
      <Heading level="h1">{title()}</Heading>
      <ContactForm
        action={sendContact.bind(null, locales.getLocale())}
        prepared={prepareForm(contactForm)}
      />
    </Stack>
  );
}
