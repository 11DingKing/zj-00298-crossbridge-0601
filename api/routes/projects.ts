import { Router, type Request, type Response } from "express";
import { db } from "../lib/db.js";
import type { ProjectType } from "../../shared/types";

const router = Router();

router.get("/", async (req: Request, res: Response): Promise<void> => {
  try {
    const { type } = req.query;
    let projects = db.getProjects();

    if (type && typeof type === "string") {
      projects = projects.filter((p) => p.type === (type as ProjectType));
    }

    res.json(projects);
  } catch (error) {
    console.error("Get projects error:", error);
    res.status(500).json({ error: "服务器内部错误" });
  }
});

router.get("/:id", async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const projects = db.getProjects();
    const project = projects.find((p) => p.id === id);

    if (!project) {
      res.status(404).json({ error: "项目不存在" });
      return;
    }

    res.json(project);
  } catch (error) {
    console.error("Get project error:", error);
    res.status(500).json({ error: "服务器内部错误" });
  }
});

export default router;
