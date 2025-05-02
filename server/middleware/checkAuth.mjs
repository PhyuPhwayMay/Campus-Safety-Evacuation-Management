import { auth, db } from "../firebase/admin.mjs";

const isAdmin = async (req, res, next)=>{
    try{
        const token = req.headers.authorization?.split("Bearer ")[1];

        if(!token){
            return res.status (401).json({error: "Missing Token"});
        }

        const decodedToken = await auth.verifyIdToken(token);

        if (decodedToken.role !== "admin"){
            return res.status (403).json({error: "You are not eligible to access this route."})
        }

        req.user = decodedToken;
        next();
    }catch(err){
        return res.status (401).json({error: "Invalid Token"});
    }
};

export default isAdmin;