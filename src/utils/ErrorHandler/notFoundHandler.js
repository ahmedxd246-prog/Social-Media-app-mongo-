const notFoundHandler = async (req, res, next) => {
  return next(new Error("Not Found Handler !!!", { cause: 404 }));
};
export default notFoundHandler;
