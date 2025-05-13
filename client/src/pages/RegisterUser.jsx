import React, { useState } from "react";
import axios from "axios";

const RegisterUser = () => {
  const [name, setName] = useState ("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("member");
  const [isApproved, setIsApproved] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");

    if (!token) {
      alert("You must be logged in as admin.");
      return;
    }

    try {
      const response = await axios.post("http://localhost:5050/users/create-user", {
        name,
        email,
        password,
        role,
        isApproved,
      }, {
        headers: {
          Authorization: `Bearer ${token}`,
        }
      });

      alert("User created: " + response.data.uuid);
      setName("");
      setEmail("");
      setPassword("");
      setIsApproved(false);
    } catch (err) {
      alert("Error: " + err.response?.data?.error || err.message);
    }
  };

  return (
    <div style={{ padding: "2rem" }}>
      <h2>Register New User (Admin Only)</h2>
      <form onSubmit={handleRegister}>
        <div>
          <label>Name:</label><br />
          <input type="name" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div>
          <label>Email:</label><br />
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div>
          <label>Password:</label><br />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <div>
          <label>Role:</label><br />
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="admin">Admin</option>
            <option value="marshal leader">Marshal Leader</option>
            <option value="warden leader">Warden Leader</option>
            <option value="marshal">Marshal</option>
            <option value="warden">Warden</option>
          </select>
        </div>
        <div>
          <label>Approved:</label>
          <input type="checkbox" checked={isApproved} onChange={(e) => setIsApproved(e.target.checked)} />
        </div>
        <button type="submit">Create User</button>
      </form>
    </div>
  );
};

export default RegisterUser;
