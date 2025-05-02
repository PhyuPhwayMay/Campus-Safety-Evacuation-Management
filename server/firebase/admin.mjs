import admin from "firebase-admin";
import serviceAccount from "../../campussafety-privatekey.json" assert { type: "json" };

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();
const auth = admin.auth();

export {admin, db, auth};