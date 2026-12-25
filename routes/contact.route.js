
import express from "express";
import { sendContactEmail } from "../Controller/contact.controller.js";

const router = express.Router();

router.post("/sendemail", sendContactEmail);

export default router;
