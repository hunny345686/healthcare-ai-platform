import type { FastifyPluginAsync } from "fastify";
import { AppError } from "../../common/errors/app-error.js";
import { createAppointmentService } from "./appointment.service.js";
import {
  createAppointmentSchema,
  getAvailableSlotsSchema,
  appointmentIdParamSchema,
  getAppointmentHistorySchema,
} from "./appointment.schema.js";

import { authenticate } from "../auth/auth.middleware.js";
import { authorizeRoles } from "../auth/auth.middleware.js";

const appointmentRoutes: FastifyPluginAsync = async (app) => {
  const appointmentService = createAppointmentService(app.prisma);

  // GET /availability
  app.get("/availability", async (request, reply) => {
    const queryResult = getAvailableSlotsSchema.safeParse(request.query);

    if (!queryResult.success) {
      throw new AppError(
        400,
        "VALIDATION_ERROR",
        "Invalid availability query parameters",
      );
    }

    const { doctorId, date } = queryResult.data;

    const availability = await appointmentService.getAvailableSlots(
      doctorId,
      date,
    );

    return reply.code(200).send({
      success: true,
      message: "Available appointment slots retrieved successfully",
      data: availability,
    });
  });

  // POST /
  app.post(
    "/",
    { preHandler: [authenticate, authorizeRoles("PATIENT")] },
    async (request, reply) => {
      const bodyResult = createAppointmentSchema.safeParse(request.body);

      if (!bodyResult.success) {
        throw new AppError(
          400,
          "VALIDATION_ERROR",
          "Invalid appointment booking request",
        );
      }

      const appointment = await appointmentService.createAppointment(
        request.user.sub,
        bodyResult.data,
      );

      return reply.code(201).send({
        success: true,
        message: "Appointment booked successfully",
        data: appointment,
      });
    },
  );

  // POST /:appointmentId/cancel
  app.post(
    "/:appointmentId/cancel",
    { preHandler: [authenticate, authorizeRoles("PATIENT")] },
    async (request, reply) => {
      const paramsResult = appointmentIdParamSchema.safeParse(request.params);

      if (!paramsResult.success) {
        throw new AppError(400, "VALIDATION_ERROR", "Invalid appointment ID");
      }

      const { appointmentId } = paramsResult.data;

      const cancellation = await appointmentService.cancelAppointment(
        request.user.sub,
        appointmentId,
      );

      return reply.code(200).send({
        success: true,
        message: "Appointment cancelled successfully",
        data: cancellation,
      });
    },
  );

  // GET / - Patient appointment history
  app.get(
    "/",
    { preHandler: [authenticate, authorizeRoles("PATIENT")] },
    async (request, reply) => {
      const queryResult = getAppointmentHistorySchema.safeParse(request.query);

      if (!queryResult.success) {
        throw new AppError(
          400,
          "VALIDATION_ERROR",
          "Invalid appointment history query parameters",
        );
      }

      const history = await appointmentService.getPatientAppointmentHistory(
        request.user.sub,
        queryResult.data,
      );

      return reply.code(200).send({
        success: true,
        message: "Appointment history retrieved successfully",
        data: history,
      });
    },
  );

  app.get(
    "/doctor/me",
    {
      preHandler: [authenticate, authorizeRoles("DOCTOR")],
    },
    async (request, reply) => {
      const parsed = getAppointmentHistorySchema.safeParse(request.query);

      if (!parsed.success) {
        return reply.status(400).send({
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid query parameters",
          },
        });
      }

      const appointments = await appointmentService.getDoctorAppointmentHistory(
        request.user.sub,
        parsed.data,
      );

      return reply.status(200).send({
        success: true,
        data: appointments,
      });
    },
  );

  app.get(
    "/admin",
    {
      preHandler: [authenticate, authorizeRoles("ADMIN")],
    },
    async (request, reply) => {
      const parsed = getAppointmentHistorySchema.safeParse(request.query);

      if (!parsed.success) {
        return reply.status(400).send({
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid query parameters",
          },
        });
      }

      const result = await appointmentService.getAllAppointments(parsed.data);

      return reply.status(200).send({
        success: true,
        data: result,
      });
    },
  );
  app.post(
    "/:appointmentId/confirm",
    {
      preHandler: [authenticate, authorizeRoles("DOCTOR")],
    },
    async (request, reply) => {
      const parsed = appointmentIdParamSchema.safeParse(request.params);

      if (!parsed.success) {
        return reply.status(400).send({
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid appointment ID",
          },
        });
      }

      const result = await appointmentService.confirmAppointment(
        request.user.sub,
        parsed.data.appointmentId,
      );

      return reply.status(200).send({
        success: true,
        data: result,
      });
    },
  );

  app.post(
    "/:appointmentId/reject",
    {
      preHandler: [authenticate, authorizeRoles("DOCTOR")],
    },
    async (request, reply) => {
      const parsed = appointmentIdParamSchema.safeParse(request.params);

      if (!parsed.success) {
        return reply.status(400).send({
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid appointment ID",
          },
        });
      }

      const result = await appointmentService.rejectAppointment(
        request.user.sub,
        parsed.data.appointmentId,
      );

      return reply.status(200).send({
        success: true,
        data: result,
      });
    },
  );

  app.post(
    "/doctor/:appointmentId/cancel",
    {
      preHandler: [authenticate, authorizeRoles("DOCTOR")],
    },
    async (request, reply) => {
      const parsed = appointmentIdParamSchema.safeParse(request.params);

      if (!parsed.success) {
        return reply.status(400).send({
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid appointment ID",
          },
        });
      }

      const result = await appointmentService.cancelAppointmentByDoctor(
        request.user.sub,
        parsed.data.appointmentId,
      );

      return reply.status(200).send({
        success: true,
        data: result,
      });
    },
  );

  app.post(
    "/:appointmentId/complete",
    {
      preHandler: [authenticate, authorizeRoles("DOCTOR")],
    },
    async (request, reply) => {
      const parsed = appointmentIdParamSchema.safeParse(request.params);

      if (!parsed.success) {
        return reply.status(400).send({
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Invalid appointment ID",
          },
        });
      }

      const result = await appointmentService.completeAppointment(
        request.user.sub,
        parsed.data.appointmentId,
      );

      return reply.status(200).send({
        success: true,
        data: result,
      });
    },
  );
};

export default appointmentRoutes;
