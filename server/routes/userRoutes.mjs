import express from "express";
import { admin, auth, db } from "../firebase/admin.mjs";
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

//delete user route
router.delete("/delete-user/:userId", isAdmin, async (req, res) => {
    const {userId} = req.params;

    try{
        //checking if this is a valid user id
        const userDoc = await db.collection("users").doc(userId).get();
        if(!userDoc.exists){
            return res.status(404).json({error: "User not found."})
        }

        const userData = userDoc.data();
        const role = userData?.role;

        //check role to delete mission data accordingly
        if(role === "marshal"){
            const missions = await db.collection("marshal_missions").where("userId", "==", userId).get();
            const deleteMission = missions.docs.map(doc => doc.ref.delete());
            await Promise.all(deleteMission);
        }else if(role === "warden"){
            const missions = await db.collection("warden_missions").where("userId", "==", userId).get();
            const deleteMission = missions.docs.map(doc => doc.ref.delete());
            await Promise.all(deleteMission);
        }

        //Removing user from assignedMarshal if have
        const routes=await db.collection("routes").where("assignedMarshal", "array-contains", userId).get();
        const unassignMarshal = routes.docs.map(doc=>
            doc.ref.update({
                   assignedMarshal:admin.firestore.FieldValue.arrayRemove(userId)
            })
        );
        await Promise.all(unassignMarshal);


        await db.collection("users").doc(userId).delete();

        await auth.deleteUser(userId);

        res.status(200).json({message: "User and related data are deleted."})
    }catch(error){
        console.log("Error deleting user: ", error);
        res.status(500).json({error: error.message});
    }
})
export default router;