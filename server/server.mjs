import express from "express";
import cors from "cors";
import userRoutes from "./routes/userRoutes.mjs"

const PORT = process.env.PORT || 5050;
const app = express();

app.use(cors());
app.use(express.json());

app.use("/users", userRoutes);

app.get("/", async(req,res)=>{
    res.send("<h1>TP Campus Safety Evacuation</h1>").status(200)
});

app.listen(PORT, ()=>{
    console.log(`Server is running on port: http://localhost:${PORT}`);
});