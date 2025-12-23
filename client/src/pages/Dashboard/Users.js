import React from "react";
import { userData } from "./demoData";

export default function Users({users}) {
  console.log(users);
  
  return (
    <div style={{ padding: "30px" }}>
      <h2>Users</h2>

      <table className="dc-table">
        <tr>
          <th>Name</th>
          <th>Email</th>
          <th>Location</th>
          <th>Verification</th>
          <th>Actions</th>
        </tr>

        {users.map(u => (
          <tr key={u.id}>
            <td>{u.full_name}</td>
            <td>{u.email}</td>
            <td>{u.location}</td>
            <td style={{color: u.is_verified ? "0C961A" : "D66204"}}>{u.is_verified ? "Done": "Yet to verify"}</td>
            <td>...</td>
          </tr>
        ))}
      </table>
    </div>
  );
}
