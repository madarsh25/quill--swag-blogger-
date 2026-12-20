import db from "../config/db.js";
import bcrypt from "bcrypt";

export const viewUsers = async (req, res) => {
    try {
        const user_id = req.user.id;

        if (!user_id) return res.status(401).json({
            message : "user cannot be empty"
        });

        // here we do not 'SELECT *' cause doing that would also reveal our heshed password in the api call
        const [users] = await db.query(`
            SELECT user_id AS id, username, email, created_at
            FROM users
            WHERE user_id = ?`
        ,[user_id]);

        if (users.length === 0) {
            return res.status(404).json({
                message : "User Not Found."
            });
        }
        
        return res.status(200).json({
            message : "user found",
            profile : users[0]
        });
    }
    catch(error){

        console.error(error);

        return res.status(500).json({
            message: "Internal server error."
        });
    }
};

export const updateUser = async (req, res) => {
    try {
        const user_id = req.user.id;
        const { username, email, password } = req.body;

        const updates = [];
        const values = [];

        // to updates and check for username
        if (username !== undefined) {
            if (typeof username !== "string" || !username.trim()){
                return res.status(400).json({
                    message : "username cannot be empty"
                });
            }

            updates.push("username = ?");
            values.push(username.trim());
        }

        // to update and check for duplicate emails
        if (email !== undefined){
            if (typeof email !== "string" || !email.trim()){
                return res.status(400).json({
                    message : "email cannot be empty"
                });
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email.trim())) {
                return res.status(400).json({
                    message : "invalid email format"
                });
            }

            const [existingEmail] = await db.query(`
                SELECT user_id FROM users 
                WHERE email = ? AND user_id != ?`, 
                [email.trim(), user_id]
            );

            if (existingEmail.length > 0) {
                return res.status(409).json({
                    message : "email is already registered"
                });
            }

            updates.push("email = ?");
            values.push(email.trim());
        }

        // to encrypt and update password
        if (password !== undefined) {
            if (typeof password !== "string" || password.length < 8) {
                return res.status(400).json({
                    message: "Password must be at least 8 characters long."
                });
            }
            
            const hashedPass = await bcrypt.hash(password, 12);

            updates.push("password = ?");
            values.push(hashedPass);
        }

        if (updates.length === 0){
            return res.status(400).json({
                message : "no changes were made"
            });
        }

        values.push(user_id);

        const query = `
            UPDATE users
            SET ${updates.join(", ")}
            WHERE user_id = ?
        `;

        await db.query(query, values);

        return res.status(200).json({
            message: "Profile updated successfully."
        });        

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            message: "Internal server error."
        });        
    }   
    
};

export const deleteUser = async (req, res) => {
    try {
        const user_id = req.user.id;

        const [result] = await db.query(`
            DELETE FROM users WHERE user_id = ?`, [user_id]
        );

        if (result.affectedRows === 0){
            return res.status(404).json({
                message : "user not found"
            });
        }

        return res.status(200).json({
            message : "user deleted successfully"
        })
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            message : "internal server error"
        });
    }
}