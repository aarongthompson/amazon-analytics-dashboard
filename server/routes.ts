import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertDataSourceSchema, insertQuerySchema } from "@shared/schema";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get("/api/data-sources", async (req, res) => {
    try {
      const sources = await storage.getDataSources();
      const redactedSources = sources.map((source) => ({
        ...source,
        credentials: source.credentials ? Object.keys(source.credentials).reduce((acc, key) => {
          acc[key] = "••••••••";
          return acc;
        }, {} as Record<string, string>) : null,
      }));
      res.json(redactedSources);
    } catch (error) {
      console.error("Error fetching data sources:", error);
      res.status(500).json({ error: "Failed to fetch data sources" });
    }
  });

  app.get("/api/data-sources/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const source = await storage.getDataSource(id);
      if (!source) {
        return res.status(404).json({ error: "Data source not found" });
      }
      const redactedSource = {
        ...source,
        credentials: source.credentials ? Object.keys(source.credentials).reduce((acc, key) => {
          acc[key] = "••••••••";
          return acc;
        }, {} as Record<string, string>) : null,
      };
      res.json(redactedSource);
    } catch (error) {
      console.error("Error fetching data source:", error);
      res.status(500).json({ error: "Failed to fetch data source" });
    }
  });

  app.post("/api/data-sources", async (req, res) => {
    try {
      const parsed = insertDataSourceSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid data source data", details: parsed.error });
      }
      const source = await storage.createDataSource(parsed.data);
      const redactedSource = {
        ...source,
        credentials: source.credentials ? Object.keys(source.credentials).reduce((acc, key) => {
          acc[key] = "••••••••";
          return acc;
        }, {} as Record<string, string>) : null,
      };
      res.status(201).json(redactedSource);
    } catch (error) {
      console.error("Error creating data source:", error);
      res.status(500).json({ error: "Failed to create data source" });
    }
  });

  app.delete("/api/data-sources/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteDataSource(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting data source:", error);
      res.status(500).json({ error: "Failed to delete data source" });
    }
  });

  app.post("/api/data-sources/:id/sync", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const source = await storage.getDataSource(id);
      if (!source) {
        return res.status(404).json({ error: "Data source not found" });
      }

      if (!source.credentials) {
        return res.status(400).json({ error: "No credentials configured for this data source" });
      }

      let syncResult: any = { message: "Sync completed" };
      
      try {
        const { 
          fetchVendorCentralData, 
          fetchSellerCentralData, 
          fetchMarketingServicesData, 
          fetchKeepaData 
        } = await import("./api-clients");

        switch (source.type) {
          case "vendor_central":
            syncResult = await fetchVendorCentralData(source.credentials as any);
            break;
          case "seller_central":
            syncResult = await fetchSellerCentralData(source.credentials as any);
            break;
          case "marketing_services":
            syncResult = await fetchMarketingServicesData(source.credentials as any);
            break;
          case "keepa":
            syncResult = await fetchKeepaData(source.credentials as any);
            break;
        }

        if (syncResult.success && syncResult.data) {
          await storage.setCachedData(id, "latest_sync", syncResult.data);
        }
      } catch (apiError) {
        console.error("API sync error:", apiError);
      }
      
      await storage.updateDataSource(id, {
        ...source,
        lastSync: new Date(),
      } as any);
      
      res.json({ 
        message: "Sync completed", 
        dataSourceId: id,
        result: syncResult 
      });
    } catch (error) {
      console.error("Error syncing data source:", error);
      res.status(500).json({ error: "Failed to sync data source" });
    }
  });

  app.get("/api/queries", async (req, res) => {
    try {
      const queryList = await storage.getQueries();
      res.json(queryList);
    } catch (error) {
      console.error("Error fetching queries:", error);
      res.status(500).json({ error: "Failed to fetch queries" });
    }
  });

  app.post("/api/ai-query", async (req, res) => {
    try {
      const { question, dataSources: selectedSources } = req.body;
      
      if (!question || typeof question !== "string") {
        return res.status(400).json({ error: "Question is required" });
      }

      const allDataSources = await storage.getDataSources();
      const connectedSources = allDataSources
        .filter((s) => s.isConnected === 1 && selectedSources?.includes(s.type))
        .map((s) => s.type);

      const systemPrompt = `You are an expert Amazon marketplace analytics assistant. You help users analyze their data from:
${connectedSources.length > 0 ? `Connected sources: ${connectedSources.join(", ")}` : "No data sources currently connected."}

Available data types:
- Vendor Central: Wholesale purchasing, PO management, vendor analytics, shipments
- Seller Central: Sales, inventory, orders, fulfillment (FBA/FBM), customer metrics
- Marketing Services: Advertising campaigns, sponsored products/brands/display, ACoS, RoAS
- Keepa: Historical pricing, sales rank tracking, competitive analysis, price drops

When answering:
1. Provide actionable insights based on the user's question
2. Reference specific metrics and data points when relevant
3. Suggest ways to improve performance when appropriate
4. If data is not available, explain what would be needed
5. Be concise but thorough in your analysis

Note: You are analyzing simulated/demo data for this dashboard. Provide realistic, helpful insights based on typical Amazon seller patterns.`;

      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: question },
        ],
        max_completion_tokens: 2048,
      });

      const answer = response.choices[0]?.message?.content || "I was unable to generate a response. Please try again.";

      await storage.createQuery({
        question,
        dataSources: selectedSources,
        answer,
      });

      res.json({
        answer,
        sources: connectedSources,
      });
    } catch (error) {
      console.error("Error processing AI query:", error);
      res.status(500).json({ error: "Failed to process query" });
    }
  });

  return httpServer;
}
