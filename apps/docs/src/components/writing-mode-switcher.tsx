'use client';

import { text } from '@k8ordo/i18n';
import { IconButton } from '@k8ordo/ui';
import { TextHorizontalIcon, TextVerticalIcon } from '@k8ordo/ui/icons';

import { useWritingMode } from '../theme/writing-mode-context';

export function WritingModeSwitcher() {
  const { writingMode, toggleWritingMode } = useWritingMode();
  const isVertical = writingMode === 'vertical';

  return (
    <IconButton
      aria-pressed={isVertical}
      label={
        isVertical
          ? text({
              ja: '横書きプレビューに切り替える',
              en: 'Switch to horizontal preview',
            })
          : text({
              ja: '縦書きプレビューに切り替える',
              en: 'Switch to vertical preview',
            })
      }
      onClick={toggleWritingMode}
    >
      {isVertical ? <TextHorizontalIcon /> : <TextVerticalIcon />}
    </IconButton>
  );
}
