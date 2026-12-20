import { Router } from "express";
import { ListMetrics } from "../../application/ListMetrics";
import { toMetricResponse } from "./responseMapping";

export function metricRoutes(listMetrics: ListMetrics): Router {
  const router = Router();
  router.get("/metrics", (request, response) => {
    response.json(listMetrics.execute().map(toMetricResponse));
  });
  return router;
}
