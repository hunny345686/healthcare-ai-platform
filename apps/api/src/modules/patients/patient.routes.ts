import type { FastifyPluginAsync } from "fastify";

import { authenticate } from "../auth/auth.middleware.js";
import { createPatientService } from "./patient.service.js";

const patientRoutes: FastifyPluginAsync = async (app) => {
  const patientService = createPatientService(app.prisma);

  app.get("/me", { preHandler: [authenticate] }, async (request, reply) => {
    const patient = await patientService.getByUserId(request.user.sub);

    return reply.code(200).send({
      success: true,
      message: "Patient profile retrieved successfully",
      data: patient,
    });
  });
};

export default patientRoutes;
