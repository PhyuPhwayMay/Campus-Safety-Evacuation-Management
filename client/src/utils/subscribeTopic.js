import { getToken } from "firebase/messaging";
import { messaging } from "../firebase/config";

export const subscribeTopic = async (topic) => {
    const token = await getToken(messaging, {vapidKey: 'BBXK-NGo3SVgfBaRt9D1WHBDWZQ76Nt4sU5cDLIEE3KHfMzHoc55OH-_Bo1UP7Iw9RGkVtJZEqSt9iGfhzfGSAs'});

    if (token) {
    await fetch("http://localhost:5050/subscribeToTopic", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, topic })
    });
  }
}
