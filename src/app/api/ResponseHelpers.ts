import { compose, filter, join, map, values } from "ramda";
import { IConfigurationServiceResponseBase } from "./merchantConfigurations/IConfigurationServiceResponseBase";
import { ReturnMessage } from "./merchantConfigurations/ReturnMessage";

interface BaseResponse {
  status: number;
  title: string;
}

interface ValidationProblemResponseErrors {
  [key: string]: string[];
}

interface ValidationProblemResponse extends BaseResponse {
  errors: ValidationProblemResponseErrors;
}

interface ProblemResponse extends BaseResponse {
  type: string;
  detail: string;
  traceId: string;
}

export async function processErrorResponse(
  response: Response
): Promise<string> {
  if (response.status === 400) {
    const badRequest: ValidationProblemResponse = await response.json();

    return join(", ", values(badRequest.errors));
  } else if (response.status === 401 || response.status === 403) {
    return "You are not authorized to access this information";
  } else if (response.status === 404) {
    return "Resource not found";
  } else if (response.status === 500) {
    const problemResponse: ProblemResponse = await response.json();

    return problemResponse.detail;
  }

  return "An unknown error has occurred";
}

const messageFilter = (x: ReturnMessage) =>
  x.messageType === "Error" || x.messageType.toString() === "4";
const messageMap = (x: ReturnMessage) => x.messageText;
const flattenMessages = compose(
  join(", "),
  map(messageMap),
  filter(messageFilter)
);

export function processResponseErrors(
  response: IConfigurationServiceResponseBase
): string | undefined {
  if (!response.isSuccess) {
    if (
      response.statusCode === "BadRequest" ||
      response.statusCode.toString() === "400"
    ) {
      return flattenMessages(response.returnMessages);
    } else if (
      response.statusCode === "Not Authorized" ||
      response.statusCode === "Forbidden" ||
      response.statusCode.toString() === "401" ||
      response.statusCode.toString() === "403"
    ) {
      return "You are not authorized to access this information";
    } else if (
      response.statusCode === "Not Found" ||
      response.statusCode.toString() === "404"
    ) {
      return "Resource not found";
    } else if (
      response.statusCode === "Internal Server Error" ||
      response.statusCode.toString() === "500"
    ) {
      return flattenMessages(response.returnMessages);
    }
  }

  return;
}
