import { Router, type Request, type Response } from "express";
import { db } from "../lib/db.js";
import {
  createToken,
  invalidateToken,
  authenticateToken,
  type AuthRequest,
} from "../middleware/auth.js";
import type { LoginRequest, LoginResponse } from "../../shared/types";

const router = Router();

router.post("/login", async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password, role }: LoginRequest = req.body;

    if (!username || !password || !role) {
      res.status(400).json({ error: "请填写用户名、密码和角色" });
      return;
    }

    const users = db.getUsers();
    const passwords = db.getPasswords();

    const user = users.find((u) => u.username === username && u.role === role);

    if (!user) {
      res.status(401).json({ error: "用户名或密码错误" });
      return;
    }

    const passwordRecord = passwords.find((p) => p.userId === user.id);
    if (!passwordRecord || passwordRecord.password !== password) {
      res.status(401).json({ error: "用户名或密码错误" });
      return;
    }

    const token = createToken(user.id);
    const response: LoginResponse = {
      token,
      userInfo: user,
    };

    res.json(response);
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "服务器内部错误" });
  }
});

router.post(
  "/logout",
  authenticateToken,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const authHeader = req.headers["authorization"];
      const token =
        authHeader && authHeader.startsWith("Bearer ")
          ? authHeader.substring(7)
          : null;

      if (token) {
        invalidateToken(token);
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Logout error:", error);
      res.status(500).json({ error: "服务器内部错误" });
    }
  },
);

router.get(
  "/me",
  authenticateToken,
  async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const users = db.getUsers();
      const user = users.find((u) => u.id === req.userId);

      if (!user) {
        res.status(404).json({ error: "用户不存在" });
        return;
      }

      res.json(user);
    } catch (error) {
      console.error("Get me error:", error);
      res.status(500).json({ error: "服务器内部错误" });
    }
  },
);

export default router;
