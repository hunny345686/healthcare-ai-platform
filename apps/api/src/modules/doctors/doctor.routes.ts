import type { FastifyPluginAsync } from "fastify";
import { AppError } from "../../common/errors/app-error.js";
import { createDoctorService } from "./doctor.service.js";
import {
  doctorParamsSchema,
  createDoctorSchema,
  replaceWeeklyAvailabilitySchema,
  upsertAvailabilityExceptionSchema,
  doctorAvailabilityExceptionParamsSchema,
} from "./doctor.schema.js";
import { authenticate, authorizeRoles } from "../auth/auth.middleware.js";

const doctorRoutes: FastifyPluginAsync = async (app) => {
  const doctorService = createDoctorService(app.prisma);

  app.get("/", async () => {
    const doctors = await doctorService.getAllDoctors();

    return {
      success: true,
      data: doctors,
    };
  });

  app.get("/:doctorId", async (request) => {
    const result = doctorParamsSchema.safeParse(request.params);

    if (!result.success) {
      throw new AppError(400, "VALIDATION_ERROR", "Invalid doctor ID");
    }

    const doctor = await doctorService.getDoctorById(result.data.doctorId);

    return {
      success: true,
      data: doctor,
    };
  });

  app.post(
    "/",
    { preHandler: [authenticate, authorizeRoles("ADMIN")] },
    async (request, reply) => {
      const result = createDoctorSchema.safeParse(request.body);

      if (!result.success) {
        throw new AppError(
          400,
          "VALIDATION_ERROR",
          "Invalid doctor registration details",
        );
      }

      const doctor = await doctorService.createDoctor(result.data);

      return reply.code(201).send({
        success: true,
        message: "Doctor created successfully",
        data: doctor,
      });
    },
  );

  app.put(
    "/me/availability/weekly",
    {
      preHandler: [authenticate, authorizeRoles("DOCTOR")],
    },
    async (request, reply) => {
      // 1. Validate the weekly schedule.
      const bodyResult = replaceWeeklyAvailabilitySchema.safeParse(
        request.body,
      );

      if (!bodyResult.success) {
        throw new AppError(
          400,
          "VALIDATION_ERROR",
          "Invalid weekly availability schedule",
        );
      }

      // 2. Resolve the authenticated user's doctor profile.
      const doctor = await doctorService.getDoctorByUserId(request.user.sub);

      // 3. Update the authenticated doctor's schedule.
      const schedule = await doctorService.replaceWeeklyAvailability(
        doctor.id,
        bodyResult.data,
      );

      // 4. Return the response.
      return reply.code(200).send({
        success: true,
        message: "Weekly availability updated successfully",
        data: schedule,
      });
    },
  );

  app.put(
    "/me/availability/exceptions/:date",
    {
      preHandler: [authenticate, authorizeRoles("DOCTOR")],
    },
    async (request, reply) => {
      // 1. Validate the date parameter.
      const paramsResult = doctorAvailabilityExceptionParamsSchema.safeParse(
        request.params,
      );

      if (!paramsResult.success) {
        throw new AppError(400, "VALIDATION_ERROR", "Invalid date");
      }

      // 2. Validate the exception body.
      const bodyResult = upsertAvailabilityExceptionSchema.safeParse(
        request.body,
      );

      if (!bodyResult.success) {
        throw new AppError(
          400,
          "VALIDATION_ERROR",
          "Invalid availability exception",
        );
      }

      // 3. Resolve the authenticated doctor's profile.
      const doctor = await doctorService.getDoctorByUserId(request.user.sub);

      // 4. Update the authenticated doctor's exception.
      const exception = await doctorService.upsertAvailabilityException(
        doctor.id,
        paramsResult.data.date,
        bodyResult.data,
      );

      return reply.code(200).send({
        success: true,
        message: "Doctor availability exception updated successfully",
        data: exception,
      });
    },
  );
};

export default doctorRoutes;
