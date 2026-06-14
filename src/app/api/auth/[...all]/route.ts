import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "../../../[locale]/auth/configuration";

export const { GET, POST } = toNextJsHandler(auth);
