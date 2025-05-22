import { deleteToken, getToken } from "firebase/messaging";
import { messaging } from "../firebase/config";

export const subscribeTopic = async (topic, resetToken = false) => {
  if (resetToken) {
    await deleteToken(messaging);
    console.log("Old Token Deleted.")
  }

  const token = await getToken(messaging, { vapidKey: 'BBXK-NGo3SVgfBaRt9D1WHBDWZQ76Nt4sU5cDLIEE3KHfMzHoc55OH-_Bo1UP7Iw9RGkVtJZEqSt9iGfhzfGSAs' });

  if (token) {
    console.log(`[subscribeTopic] Subscribing token: ${token} to topic: ${topic}`);
    await fetch("http://localhost:5050/subscribeToTopic", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, topic })
    });
  }
}

export const unsubscribeTopic = async (topic) => {
  const token = await getToken(messaging, { vapidKey: 'BBXK-NGo3SVgfBaRt9D1WHBDWZQ76Nt4sU5cDLIEE3KHfMzHoc55OH-_Bo1UP7Iw9RGkVtJZEqSt9iGfhzfGSAs' });

  if (token) {
    console.log(`[subscribeTopic] Subscribing token: ${token} to topic: ${topic}`);
    await fetch("http://localhost:5050/unsubscribeFromTopic", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, topic }),
    });
  }


  console.log("Unsubscribing from topic:", topic, "Token:", token);
};