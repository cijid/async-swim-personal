const fs = require("fs");
const path = require("path");
const headers = require("./cors");
const multipart = require("./multipartUtils");

// Path for the background image ///////////////////////
module.exports.backgroundImageFile = path.join("./media/", "background.jpg");
////////////////////////////////////////////////////////

let messageQueue = null;
module.exports.initialize = (queue) => {
  messageQueue = queue;
};

module.exports.router = (req, res, next = () => {}) => {
  //Stop the SPAM
  if (req.method === "GET" && req.url === "/") {
    const command = messageQueue.dequeue();

    if (command) {
      console.log(`Sending command: ${command}`);
    }

    res.writeHead(200, {
      ...headers,
      "Content-Type": "application/json",
    });

    res.end(JSON.stringify({ command }));
    next();
    return;
  }

  if (req.url !== "/") {
    console.log("Serving request type " + req.method + " for url " + req.url);
  }

  //Get Background Image
  if (req.method === "GET" && req.url === "/background.jpg") {
    fs.readFile(module.exports.backgroundImageFile, (err, data) => {
      if (err) {
        res.writeHead(404, headers);
        res.end();
        next();
        return;
      }

      res.writeHead(200, {
        ...headers,
        "Content-Type": "image/jpeg",
      });

      res.end(data);
      next();
    });

    return;
  }

  //Swim Commands
  if (req.method === "GET") {
    const command = messageQueue.dequeue();

    console.log(`Sending command: ${command}`);

    res.writeHead(200, {
      ...headers,
      "Content-Type": "application/json",
    });

    res.end(JSON.stringify({ command: command }));

    next();
    return;
  }

  //New Background Image
  //lemme just use express PLEASE
  if (req.method === "POST" && req.url === "/media/background.jpg") {
    console.log("Serving request type " + req.method + " for url " + req.url);

    const dirPath = path.join(__dirname, "..", "media");
    const imagePath = path.join(dirPath, "background.jpg");

    // Automatically create the directory if it does not exist
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }

    const chunks = [];

    req.on("data", (chunk) => {
      chunks.push(chunk);
      // console.log(chunk);
    });

    req.on("end", () => {
      const reqBuffer = Buffer.concat(chunks);
      // console.log(reqBuffer);

      const uploadedImage = multipart.getFile(reqBuffer);

      fs.writeFile(imagePath, uploadedImage.data, (err) => {
        if (err) {
          console.error("You done messed up. File system error: ", err);

          res.writeHead(500, {
            ...headers,
            "Content-Type": "text/plain",
          });

          res.end("Internal Server Error");
          next();
          return;
        }

        console.log("Background image successfully uploaded and overwritten!");

        res.writeHead(200, {
          ...headers,
          "Content-Type": "text/plain",
        });

        res.end("Upload successful");
        next();
      });
    });

    req.on("error", (err) => {
      console.error("Request stream error:", err);

      res.writeHead(400, {
        ...headers,
        "Content-Type": "text/plain",
      });

      res.end("Bad Request");
      next();
    });

    return;
  }

  res.writeHead(200, headers);
  res.end();
  next();
};
