import serverless from "serverless-http";
import app from "./app";

function kwot() {
    return serverless(app);
}

export default kwot;