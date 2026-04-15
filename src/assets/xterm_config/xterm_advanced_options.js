window.inflateOptions([
  {
    type: 'boolean',
    name: 'Disable Stdin',
    description: 'Whether input should be disabled',
    path: ['xterm', 'disableStdin'],
  },
  {
    type: 'number',
    name: 'Letter Spacing',
    description: 'The spacing in whole pixels between characters.',
    path: ['xterm', 'letterSpacing'],
  },
  {
    type: 'number',
    name: 'Line Height',
    description:
      'Line height, multiplied by the font size to get the height of terminal rows.',
    path: ['xterm', 'lineHeight'],
    float: true,
  },
  {
    type: 'enum',
    name: 'Terminal Log Level',
    description: 'Log level for the terminal library.',
    path: ['xterm', 'logLevel'],
    enum: ['debug', 'info', 'warn', 'error', 'off'],
  },
  {
    type: 'boolean',
    name: 'Macintosh Option Key as Meta Key',
    description:
      'When enabled, the Option key on Macs will be interpreted as the Meta key.',
    path: ['xterm', 'macOptionIsMeta'],
  },
  {
    type: 'boolean',
    name: 'Macintosh Option Click Forces Selection',
    description:
      "Whether holding a modifier key will force normal selection behavior, regardless of whether the terminal is in mouse events mode. This will also prevent mouse events from being emitted by the terminal. For example, this allows you to use regular selection inside tmux with mouse mode enabled.",
    path: ['xterm', 'macOptionClickForcesSelection'],
  },
  {
    type: 'number',
    name: 'Forced Contrast Ratio',
    description:
      'Miminum contrast ratio for terminal text. This will alter the foreground color dynamically to ensure the ratio is met. Goes from 1 (do nothing) to 21 (strict black and white).',
    path: ['xterm', 'minimumContrastRatio'],
    float: true,
  },
  {
    type: 'boolean',
    name: 'Right Click Selects Words',
    description: 'Whether to select the word under the cursor on right click.',
    path: ['xterm', 'rightClickSelectsWord'],
  },
  {
    type: 'text',
    name: 'Word Separator',
    description:
      'All characters considered word separators. Used for double-click to select word logic. Encoded as JSON in this editor for editing convienience.',
    path: ['xterm', 'wordSeparator'],
    json: true,
  },
]);
