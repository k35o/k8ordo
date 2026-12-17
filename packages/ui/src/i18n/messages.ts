export type Messages = {
  /** Alert / Dialog / Drawer の閉じるボタン */
  close: string;
  /** FormControl の必須バッジ */
  required: string;
  /** Spinner の読み込み中ラベル */
  loading: string;
  /** Avatar の名前が無いときの代替名 */
  avatar: string;
  /** Code の色見本ラベル。実際の色文字列と `: ` で連結される */
  color: string;

  /** Alert のステータスを読み上げ専用テキストで補う */
  alertSuccess: string;
  alertInfo: string;
  alertWarning: string;
  alertError: string;

  /** Toast のビューポート（region ランドマーク）名 */
  toastRegion: string;

  /** CopyButton の既定のラベル */
  copy: string;
  /** CopyButton が押した結果として読み上げる文言 */
  copied: string;
  copyFailed: string;

  /** Combobox の候補を開くボタン */
  comboboxToggle: string;
  /** Combobox の候補が見つからなかったとき */
  comboboxEmpty: string;
  /** Combobox の search が失敗したとき */
  comboboxFailed: string;
  /** multiple の Combobox で、選んだ候補 1 つを外すボタン */
  comboboxRemoveTag: string;
  /** multiple の Combobox で、選んだ候補をすべて外すボタン */
  comboboxClear: string;

  fileFieldRemove: string;
  fileFieldTrigger: string;
  /** FileField.Dropzone の既定の案内 */
  fileFieldDrop: string;
  /** FileField と PromptInput が accept に当たらず追加しなかったファイル。ファイル名の一覧と `: ` で連結される */
  fileRefusedType: string;
  /** FileField と PromptInput が maxFiles（multiple でない FileField は 1）を超えて追加しなかったファイル。ファイル名の一覧と `: ` で連結される */
  fileRefusedLimit: string;
  /** FileField と PromptInput がドロップで受け取り、中身を取り込まずに外したフォルダー。フォルダー名の一覧と `: ` で連結される */
  fileRefusedFolder: string;

  numberFieldIncrement: string;
  numberFieldDecrement: string;

  /** RangeSlider の下側のつまみ。部品の名前（aria-label など）の後に続けて読まれる */
  rangeSliderStart: string;
  /** RangeSlider の上側のつまみ */
  rangeSliderEnd: string;

  calendarPreviousMonth: string;
  calendarNextMonth: string;
  /** DatePicker のカレンダーを開くボタン */
  datePickerOpen: string;
  /** DatePicker が開くポップオーバー（dialog）の名前 */
  datePickerDialog: string;

  /** ColorPicker の HSL のつまみ */
  colorPickerHue: string;
  colorPickerSaturation: string;
  colorPickerLightness: string;
  /** ColorPicker の見本のボタンをまとめる group の名前 */
  colorPickerSwatches: string;
  /** ColorPicker の欄の横の色。押すとブラウザの色選びを開く */
  colorPickerOpen: string;

  passwordShow: string;
  passwordHide: string;

  /** Anchor と Card が新しいタブで開くリンクに添える読み上げ専用の文言 */
  opensInNewTab: string;

  /** Breadcrumb の nav ランドマーク名 */
  breadcrumb: string;
  tabList: string;

  /** Pagination の nav ランドマーク名 */
  paginationLabel: string;
  paginationPrevious: string;
  paginationNext: string;

  /** Stepper の済んだ段に添える読み上げ専用の文言 */
  stepperComplete: string;
  /** DataTable の列の表示を切り替えるボタンと、その一覧の見出し */
  dataTableColumns: string;
  /** DataTable の見出しの行の、表示中の行をまとめて選ぶチェックボックス */
  dataTableSelectAll: string;
  /** DataTable の各行のチェックボックス。行の見出しが後に続く */
  dataTableSelectRow: string;

  /** CodeBlock のコピーボタン */
  codeBlockCopy: string;
  /** Carousel の aria-roledescription（region と各スライド） */
  carousel: string;
  carouselSlide: string;
  carouselPrevious: string;
  carouselNext: string;
  /** TableOfContents の見出し（nav の名前にもなる） */
  tableOfContents: string;

  /** CommandPalette の dialog の名前 */
  commandPalette: string;
  /** CommandPalette の検索欄の名前と placeholder */
  commandPaletteSearch: string;
  /** CommandPalette で一致するコマンドが無いとき */
  commandPaletteEmpty: string;

  /** ResizablePanels.Handle の既定の名前。値は 1 枚目の大きさ */
  resizablePanelsHandle: string;

  /** Conversation.Messages の log ランドマーク名 */
  chat: string;
  scrollToLatest: string;
  reasoning: string;
  reasoningStreaming: string;
  /** Suggestion.List の group 名 */
  suggestions: string;
  send: string;
  stop: string;
  /** PromptInput.Attach の開くボタン */
  attach: string;
  /** Attachment.List / PromptInput.Attachments の list 名 */
  attachments: string;
  /** 添付 1 件を外すボタン。どの添付かは aria-describedby のファイル名で補う */
  attachmentRemove: string;
  /** 画像の添付に filename が無いときの代替テキスト */
  attachmentImage: string;
  /** Source.List の list 名 */
  sources: string;
  /** Message.Actions の group 名 */
  messageActions: string;
  regenerate: string;
  feedbackPositive: string;
  feedbackNegative: string;
  toolInput: string;
  toolOutput: string;
  toolError: string;
  toolDenied: string;
  /** ToolInvocation の承認待ちで、requestReason が無いときの問いかけ */
  toolApprovalRequest: string;
  toolApprove: string;
  toolDeny: string;

  /**
   * Response が描画する Markdown のコントロール文言。
   * 書式名（Markdown / CSV / TSV / SVG / PNG / MMD）は翻訳対象にしない
   */
  responseCopied: string;
  responseCopyCode: string;
  responseCopyLink: string;
  responseCopyTable: string;
  responseCopyTableAsCsv: string;
  responseCopyTableAsMarkdown: string;
  responseCopyTableAsTsv: string;
  responseDownloadDiagram: string;
  responseDownloadDiagramAsMmd: string;
  responseDownloadDiagramAsPng: string;
  responseDownloadDiagramAsSvg: string;
  responseDownloadFile: string;
  responseDownloadImage: string;
  responseDownloadTable: string;
  responseDownloadTableAsCsv: string;
  responseDownloadTableAsMarkdown: string;
  responseExitFullscreen: string;
  responseViewFullscreen: string;
  responseImageNotAvailable: string;
  /** linkSafety を有効にしたときだけ出る外部リンク確認の文言 */
  responseOpenExternalLink: string;
  responseExternalLinkWarning: string;
  responseOpenLink: string;
};
