'use client';

import { DropdownMenu } from '@k8ordo/ui';
import { MoonIcon } from '@k8ordo/ui/icons';
import { useState } from 'react';

export function DropdownMenuBasicPreview() {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger label="Actions" />
      <DropdownMenu.Content>
        <DropdownMenu.Item label="Edit" onAction={() => undefined} />
        <DropdownMenu.Item label="Duplicate" onAction={() => undefined} />
        <DropdownMenu.Item label="Delete" onAction={() => undefined} />
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
}

export function DropdownMenuIconTriggerPreview() {
  return (
    <>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger icon={<MoonIcon size="sm" />} label="Theme" />
        <DropdownMenu.Content>
          <DropdownMenu.Item label="Light" onAction={() => undefined} />
          <DropdownMenu.Item label="Dark" onAction={() => undefined} />
          <DropdownMenu.Item label="System" onAction={() => undefined} />
        </DropdownMenu.Content>
      </DropdownMenu.Root>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger
          icon={<MoonIcon size="lg" />}
          iconOnly
          label="Theme"
        />
        <DropdownMenu.Content>
          <DropdownMenu.Item label="Light" onAction={() => undefined} />
          <DropdownMenu.Item label="Dark" onAction={() => undefined} />
          <DropdownMenu.Item label="System" onAction={() => undefined} />
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    </>
  );
}

export function DropdownMenuRadioPreview() {
  const [version, setVersion] = useState('2');
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger label={`Version ${version}`} />
      <DropdownMenu.Content>
        <DropdownMenu.RadioGroup
          changeAction={setVersion}
          label="Version shown"
          value={version}
        >
          <DropdownMenu.RadioItem label="Version 1" value="1" />
          <DropdownMenu.RadioItem label="Version 2" value="2" />
          <DropdownMenu.RadioItem label="Version 3" value="3" />
        </DropdownMenu.RadioGroup>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
}

export function DropdownMenuSizesPreview() {
  return (
    <>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger label="Small" size="sm" />
        <DropdownMenu.Content>
          <DropdownMenu.Item label="Edit" onAction={() => undefined} />
          <DropdownMenu.Item label="Delete" onAction={() => undefined} />
        </DropdownMenu.Content>
      </DropdownMenu.Root>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger label="Medium" size="md" />
        <DropdownMenu.Content>
          <DropdownMenu.Item label="Edit" onAction={() => undefined} />
          <DropdownMenu.Item label="Delete" onAction={() => undefined} />
        </DropdownMenu.Content>
      </DropdownMenu.Root>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger label="Large" size="lg" />
        <DropdownMenu.Content>
          <DropdownMenu.Item label="Edit" onAction={() => undefined} />
          <DropdownMenu.Item label="Delete" onAction={() => undefined} />
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    </>
  );
}

export function DropdownMenuPlacementPreview() {
  return (
    <>
      <DropdownMenu.Root placement="bottom-start">
        <DropdownMenu.Trigger label="Bottom Start" />
        <DropdownMenu.Content>
          <DropdownMenu.Item label="Edit" onAction={() => undefined} />
          <DropdownMenu.Item label="Delete" onAction={() => undefined} />
        </DropdownMenu.Content>
      </DropdownMenu.Root>
      <DropdownMenu.Root placement="bottom-end">
        <DropdownMenu.Trigger label="Bottom End" />
        <DropdownMenu.Content>
          <DropdownMenu.Item label="Edit" onAction={() => undefined} />
          <DropdownMenu.Item label="Delete" onAction={() => undefined} />
        </DropdownMenu.Content>
      </DropdownMenu.Root>
      <DropdownMenu.Root placement="top-start">
        <DropdownMenu.Trigger label="Top Start" />
        <DropdownMenu.Content>
          <DropdownMenu.Item label="Edit" onAction={() => undefined} />
          <DropdownMenu.Item label="Delete" onAction={() => undefined} />
        </DropdownMenu.Content>
      </DropdownMenu.Root>
    </>
  );
}
