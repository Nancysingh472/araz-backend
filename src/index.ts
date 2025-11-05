import http, { Server } from "http";
import app from "./app";
import { Request, Response } from "express"; // 👈 add this line

const PORT: number = parseInt((process.env.PORT || 6060).toString());
const httpServer: Server = http.createServer(app);

// Test route
app.get("/test", (req: Request, res: Response) => {
  res.status(200).json({
    message: "Test route working successfully 🚀",
  });
});

httpServer.listen(PORT, () => {
  console.log(`Server started on port: ${PORT}`);
});
