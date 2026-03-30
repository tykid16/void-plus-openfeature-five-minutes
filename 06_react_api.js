import express from "express";
import Router from "express-promise-router";
import cors from "cors";
import cowsay from "cowsay";
import { OpenFeature, InMemoryProvider } from "@openfeature/server-sdk";

const app = express();
const routes = Router();

app.use(cors({ origin: true }));

const featureFlags = OpenFeature.getClient();

const FLAG_CONFIGURATION = {
  "with-cows": {
    variants: {
      on: true,
      off: false,
    },
    disabled: false,
    defaultVariant: "off",
    contextEvaluator: (context) => {
      if (context.cow === "Bessie") {
        return "on";
      }
      return "off";
    },
  },
};

const featureFlagProvider = new InMemoryProvider(FLAG_CONFIGURATION);
OpenFeature.setProvider(featureFlagProvider);

routes.get("/api/hello", async (req, res) => {
  const context = {
    cow: req.get("x-cow"),
  };
  const withCows = await featureFlags.getBooleanValue(
    "with-cows",
    false,
    context
  );
  const body = withCows
    ? cowsay.say({ text: "Hello, world!" })
    : "Hello, world!";
  res.json({ withCows, body });
});

routes.get("/", async (req, res) => {
  res.setHeader("content-type", "text/plain");
  const context = {
    cow: req.get("x-cow"),
  };
  const withCows = await featureFlags.getBooleanValue(
    "with-cows",
    false,
    context
  );
  if (withCows) {
    res.send(cowsay.say({ text: "Hello, world!" }));
  } else {
    res.send("Hello, world!");
  }
});

app.use(routes);

app.listen(3333, () => {
  console.log("Server running at http://localhost:3333");
  console.log("  GET /          — text/plain (tutorial と同じ)");
  console.log("  GET /api/hello — JSON（React void-ui 用）");
});
