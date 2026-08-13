const fs = require("fs");
const path = require("path");
const headers = require("./cors");
const multipart = require("./multipartUtils");

// Path for the background image ///////////////////////
module.exports.backgroundImageFile = path.join(".", "background.jpg");
////////////////////////////////////////////////////////

let messageQueue = null;
module.exports.initialize = (queue) => {
  messageQueue = queue;
};

module.exports.router = (req, res, next = () => {}) => {
  console.log("Serving request type " + req.method + " for url " + req.url);

  if (req.method === "GET") {
    const directions = ["left", "right", "up", "down"];

    const randomIndex = Math.floor(Math.random() * directions.length);
    const command = directions[randomIndex];

    console.log(`Sending command: ${command}`);

    res.writeHead(200, {
      ...headers,
      "Content-Type": "application/json",
    });

    res.end(JSON.stringify({ command: command }));

    next();
    return;
  }

  res.writeHead(200, headers);
  res.end();
  next();
};
