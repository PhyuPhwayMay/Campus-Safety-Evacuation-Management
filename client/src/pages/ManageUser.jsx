import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getDocs, collection } from "firebase/firestore";
import { db } from "../firebase/routeService";

import UserTable from "../components/UserTable";

const ManageUser = () => {
    const [users, setUsers] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchUser = async () => {
            const userSnap = await getDocs(collection(db, 'users'));
            const usersData = userSnap.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
            }));
            setUsers(usersData);
        };

        fetchUser();
    }, []);

    //function for handling delete user
    const handleDelete = async (id) => {
        const token = localStorage.getItem("token");
        if (!window.confirm("Are you sure you want to delete this user?")) return;

        const response = await fetch(`http://localhost:5050/users/delete-user/${id}`, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`,
            }
        });

        if (response.ok) {
            setUsers((prev) => prev.filter((user) => user.id !== id));
        } else {
            const err = await response.json();
            alert("Failed to delete user: " + err.error);
        }
    };

    return (
        <div className="page">
            <div className="header">
                <button className="btn btn-primary" onClick={() => navigate("/admin")}>Back to Admin Dashboard</button>
            </div>
            <div className="content">
                <h2>Users Management</h2>
                <button onClick={() => navigate("/register")}>Register new user</button>
                <UserTable
                    users={users}
                    onDelete={handleDelete}
                />
            </div>
        </div>
    )
}

export default ManageUser;