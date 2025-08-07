import express from "express";
import cors from "cors";
import admin from "firebase-admin";
import userRoutes from "./routes/userRoutes.mjs"
import chatbotRoute from "./routes/chatbot.mjs";
import dotenv from "dotenv";
dotenv.config();
console.log("Loaded TOGETHER_API_KEY:", process.env.TOGETHER_API_KEY ? "YES" : "NO");




const PORT = process.env.PORT || 5050;
const app = express();

app.use(cors());
app.use(express.json());

//Firebase Admin SDK
import serviceAccount from "../campussafety-privatekey.json" assert { type: "json" };

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

//Subscribe to topic
app.post("/subscribeToTopic", async (req, res) => {
  const { token, topic } = req.body;

  if (!token || !topic) return res.status(400).send("Missing token or topic");

  try {
    const response = await admin.messaging().subscribeToTopic(token, topic);
    res.status(200).json({ message: `Subscribed to ${topic}`, response });
  } catch (error) {
    console.error(error);
    res.status(500).send("Subscription failed");
  }
});

//Unsubscribe to topic
app.post("/unsubscribeFromTopic", async (req, res) => {
  const { token, topic } = req.body;
  console.log(`[Unsubscribe Request] token=${token} topic=${topic}`);

  if (!token || !topic) return res.status(400).send("Missing token or topic");

  try {
    const response = await admin.messaging().unsubscribeFromTopic(token, topic);
    console.log("Unsubscribe response:", response);
    res.status(200).json({ message: `Unsubscribed to ${topic}`, response });
  } catch (error) {
    console.error(error);
    res.status(500).send("Unsubscription failed");
  }
});

//Notify admin
app.post("/notifyAdmin", async (req, res) => {
  const { title, body } = req.body;

  try {
    await admin.messaging().send({
      notification: { title, body },
      topic: "admin"
    });
    res.status(200).send("Notification sent to admin");
  } catch (error) {
    console.error(error);
    res.status(500).send("Failed to notify admin");
  }
});

// ✅ FCM: Start Simulation
app.post("/startSimulation", async (req, res) => {
  const { title, body } = req.body;

  try {
    await admin.messaging().send({
      notification: { title, body },
      topic: "simulation"
    });

    const marshal_missions = await admin.firestore().collection("marshal_missions").get();
    const warden_missions = await admin.firestore().collection("warden_missions").get();

    for (const doc of marshal_missions.docs){
      await doc.ref.update({
        status: "Pending",
        completedAt: null
      })
    }

    for (const doc of warden_missions.docs){
      await doc.ref.update({
        status: "Pending",
        completedAt: null
      })
    }
    
    res.status(200).send("Simulation started");
  } catch (error) {
    console.error(error);
    res.status(500).send("Failed to start simulation");
  }
});

app.use("/users", userRoutes);

app.get("/", async(req,res)=>{
    res.send("<h1>TP Campus Safety Evacuation</h1>").status(200)
});

app.use("/chat", chatbotRoute);

app.listen(PORT, ()=>{
    console.log(`Server is running on port: http://localhost:${PORT}`);
});