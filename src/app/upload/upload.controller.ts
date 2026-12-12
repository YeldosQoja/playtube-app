import type { RequestHandler } from "express";
import { UploadService } from "#components/upload/upload.service.js";
import type { LoggerService } from "#lib/logger.service.js";
import { HttpStatusCode } from "#utils/HttpStatusCode.js";
import { nanoid } from "nanoid";
import { CreateUploadSessionBody } from "#validators/upload/create-upload-session.schema.js";
import { CompleteMultipartUploadBody } from "#validators/upload/complete-multipart-upload.schema.js";

export function createUploadController(
  uploadService: UploadService,
  loggerService: LoggerService,
) {
  return {
    createUploadSession: (async (req, res) => {
      const { contentType } = req.body as CreateUploadSessionBody;
      const key = nanoid();
      const { url } = await uploadService.createUploadSession({
        authUserId: req.user.id,
        key,
        contentType,
      });

      loggerService.info("Signed upload url created.");
      res.status(HttpStatusCode.OK).send({
        msg: "Success!",
        url,
        key,
      });
    }) satisfies RequestHandler,
    completeMultipartUpload: (async (req, res) => {
      const { uploadSession, key, parts } =
        req.body as CompleteMultipartUploadBody;

      await uploadService.completeMultipartUploadSession({
        userId: req.user.id,
        sessionId: uploadSession,
        key,
        parts,
      });

      loggerService.info("Multipart upload complete.");

      res.status(HttpStatusCode.OK).send({
        msg: `Multipart upload session ${uploadSession} has completed!`,
      });
    }) satisfies RequestHandler,

    abortMultipartUpload: (async (req, res) => {
      const { uploadSession, key } = req.body;
      await uploadService.abortMultipartUploadSession({
        sessionId: uploadSession,
        key,
        userId: req.user.id,
      });

      loggerService.info("Multipart upload aborted.");

      res.status(HttpStatusCode.OK).send({
        msg: `Multipart upload session ${uploadSession} has been cancelled successfully!`,
      });
    }) satisfies RequestHandler,
  };
}

export type UploadController = ReturnType<typeof createUploadController>;
