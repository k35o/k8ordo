declare module '*?img' {
  // oxlint-disable-next-line typescript/consistent-type-imports -- an ambient module cannot import a relative path (TS2439)
  const image: import('../src/runtime/route-files').ImportedImage;
  export default image;
}
