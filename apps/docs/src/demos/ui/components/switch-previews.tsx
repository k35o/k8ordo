'use client';

import { Switch } from '@k8ordo/ui';
import { useState } from 'react';

export function SwitchControlledPreview() {
  const [checked, setChecked] = useState(false);

  return (
    <Switch
      checked={checked}
      label="Controlled switch"
      changeAction={(next) => {
        setChecked(next);
      }}
    />
  );
}
