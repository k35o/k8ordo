// @types/subset-font は 2.3 の型のままで、2.6 で入った keepFeatures が無い
declare module 'subset-font' {
  type Options = {
    targetFormat: 'woff2' | 'sfnt';
    variationAxes?: Record<string, number | { min: number; max: number }>;
    keepFeatures?: string[];
    preserveNameIds?: number[];
  };

  const subsetFont: (
    font: Buffer,
    text: string,
    options: Options,
  ) => Promise<Buffer>;
  export default subsetFont;
}
