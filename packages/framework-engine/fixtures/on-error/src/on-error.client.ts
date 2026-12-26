const onError = (): never => {
  throw new Error('MARK_ON_CLIENT_ERROR');
};

export default onError;
