const guard = (): never => {
  throw new Error('the guard failed');
};

export default guard;
