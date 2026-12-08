import http from "http";
import app from "./src/app.js";
import { initSocket } from "./src/socket/socket.js";

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);
initSocket(server);

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
