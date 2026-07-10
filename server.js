const https = require("https");
const { parse } = require("url");
const next = require("next");
const fs = require("fs");

// HTTPS options
const httpsOptions = {
  key: fs.readFileSync("./localhost-key.pem"),
  cert: fs.readFileSync("./localhost-cert.pem"),
  allowHTTP1: true, // Add this line to force HTTP/1.1
};

const app = next({ dev: true });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  https
    .createServer(httpsOptions, (req, res) => {
      const parsedUrl = parse(req.url, true);
      handle(req, res, parsedUrl);
    })
    .listen(3000, () => {
      // console.log("> Ready on https://localhost:3000");
    });
});
