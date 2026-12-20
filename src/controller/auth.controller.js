import db from "../config/db.js";
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

async function Register(req, res) {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        message: "All fields are required"
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (typeof email !== "string" || !emailRegex.test(email)) {
      return res.status(400).json({
        message: "Invalid email format"
      });
    }

    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters long"
      });
    }

    const [existingUser] = await db.query(
      "SELECT user_id FROM users WHERE username = ? OR email = ?",
      [username, email],
    );

    if (existingUser.length > 0) {
      return res.status(409).json({
        success: false,
        message: "User already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const [result] = await db.query(
      "INSERT INTO users (username, email, password) VALUES (?, ?, ?)",
      [username, email, hashedPassword]
    );

    return res.status(201).json({
      success: true,
      message: "User registration successful",
      user: {
        id: result.insertId,
        username,
        email,
      },
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
};

async function Login(req, res){
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({
        message: "Username/email and password are required"
      });
    }

    const [users] = await db.query(
      "SELECT * FROM users WHERE username = ? OR email = ?",
      [identifier, identifier]
    );

    if (users.length === 0){
      return res.status(401).json({
        message : "Invalid credentials"
      });
    }

    const user = users[0];

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        message : "Invalid credentials"
      });
    }

    const token = jwt.sign(
        {
            id: user.user_id,
            username: user.username
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || '1d'
        }
    );

    return res.status(200).json({
      success: true,
      message : "Login Successful",
      token,
      user: {
        id: user.user_id,
        username: user.username,
        email: user.email
      }
    });
    
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message : "Internal Server Error"
    });
  }
};

export { Register, Login };