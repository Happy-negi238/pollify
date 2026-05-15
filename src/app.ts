import express from "express";
import cors from "cors";

export function createApp(){
    const app = express();

    app.use(cors({
        origin: "http://localhost:5173",
        credentials: true,
    }));

    app.use(express.json());
    
    app.get("/health", (__, res) => {
        res.json({ ok: true });
    });

    return app;
}
