import express from "express";
import { auth, db } from "../firebase/admin.mjs";
import isAdmin from "../middleware/checkAuth.mjs";

const router = express.Router();

//creating user
router.post("/create-user", isAdmin, async (req, res) => {
    try {
        const validRoles = ["admin", "marshal leader", "warden leader","marshal", "warden"]
        const { name, email, password, role, isApproved } = req.body;

        //checking required fields
        if (!name || !email || !password || !role) {
            return res.status(400).json({ error: "Missing required fields" });
        }

        //checking valid roles
        if(!validRoles.includes(role)){
            return res.status(400).json({error: "Invalid Role. Valid roles are admin, marshal leader, warden leader, marshal, warden. "})
        }

        //creating new Firebase Auth user
        const user = await auth.createUser({
            email,
            password
        });

        //setting role in auth
        await auth.setCustomUserClaims(user.uid, { role });

        //storing the data in firestore
        await db.collection("users").doc(user.uid).set({
            name,
            email,
            role,
            isApproved,
            assignedRoute: null,
        });

        res.status(200).json({ message: "User Created", uuid: user.uid });
    } catch (err) {
        console.error("Error creating user:", err);
        res.status(500).json({ error: err.message });
    }
});

export default router;