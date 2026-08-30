
import { Router } from "express";
import { supabaseAdmin } from "../lib/supabase.js";
const webhookRouter = Router();
webhookRouter.post("/paystack", async (req, res) => {
  console.log("Paystack webhook received:", req.body);
  // TODO: verify signature and process event
  res.status(200).json({ received: true });
});
export default webhookRouter;
