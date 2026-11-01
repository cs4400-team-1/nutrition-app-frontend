import express from "express";
import * as cheerio from "cheerio";
import { z } from "zod";

const ParserSchema = z.object({
  url: z.url(),
});

export function createParserRouter() {
  const router = express.Router();

  router.post("/api/parser", async (req, res) => {
    const parsed = ParserSchema.safeParse(req.body);

    if (!parsed.success) {
      res.status(500).json({
        error: `Invalid request body:\n${z.prettifyError(parsed.error)}`,
      });
      return;
    }

    const websiteResponse = await fetch(parsed.data.url);

    if (!websiteResponse.ok) {
      res.status(500).json({
        error: "Website fetch returned non-success response code",
      });
      return;
    }

    const body = await websiteResponse.text();

    const $ = cheerio.load(body);

    const jsonLd = $('script[type="application/ld+json"]')
      .toArray()
      .map((it) => {
        try {
          const text = $(it).html();
          return JSON.parse(text ?? "");
        } catch {
          return "";
        }
      })
      .filter((it) => it !== "");

    res.status(200).json(jsonLd);
  });

  return router;
}
