// Express 5 encaminha para cá também os erros de handlers async (Promise rejeitada).
module.exports = (error, request, response, _next) => {
  // Erros do próprio Express/body-parser (ex.: JSON malformado) trazem status 4xx.
  const status = error.status ?? error.statusCode;
  if (status >= 400 && status < 500) {
    return response.status(status).json({ error: error.message });
  }

  console.error("### Error Handler");
  console.error(error);
  response.status(500).json({ error: "Internal server error" });
};
