import { GraphQLClient } from "@refinedev/nestjs-query";
import { GraphQLFormattedError } from "graphql";
type Error = {
  message: string;
  statusCode: string | number;
}

const customFetch = async (url: string, options: RequestInit) => {
  const accessToken = localStorage.getItem("access_token");

  const headers = new Headers(options.headers);
  if (accessToken && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  headers.set("Content-Type", "application/json");
  headers.set("Apollo-Require-Preflight", "true");

  return await fetch(url, {
    ...options,
    headers,
  });
};

const getGrphQLErrorMessage = (body: any): Error | null => {
  if (!body) {
    return {
      message: "Unknown error",
      statusCode: "Internal Server Error",
    }
  }
  if ("errors" in body) {
    const errors = body.errors;
    const errorMessages = errors?.map((error: any) => error?.message).join(", ");
    const code = errors?.[0]?.extensions?.code;

    // return new Error(errorMessages || "Unknown GraphQL error");
    return {
      message: errorMessages || "Unknown GraphQL error",
      statusCode: code || 500,
    }

  }
  return null;
}

export const fetchWrapper = async (url: string, options: RequestInit) => {
  const response = await customFetch(url, options);
  const responseClone = response.clone();
  const body = await responseClone.json().catch(() => null);
  const error = getGrphQLErrorMessage(body);

  if (error) {
    throw error;
  }
  return response;
}
