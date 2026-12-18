import { ClerkAPIError } from "@clerk/types";
import { TranslationKey } from "@/i18n/translations";

export const getClerkErrorKey = (
  code?: string | null
): TranslationKey => {
  const value = (code ?? "").toLowerCase();
  if (value.includes("password_incorrect")) {
    return "auth.error.passwordIncorrect";
  }
  if (value.includes("identifier_not_found")) {
    return "auth.error.identifierNotFound";
  }
  if (value.includes("identifier_exists")) {
    return "auth.error.identifierExists";
  }
  if (value.includes("code_incorrect")) {
    return "auth.error.codeIncorrect";
  }
  if (value.includes("param_format_invalid") || value.includes("email_address")) {
    return "auth.error.emailInvalid";
  }
  if (value.includes("password_length") || value.includes("password_pwned")) {
    return "auth.error.passwordInvalid";
  }
  if (value.includes("rate_limit") || value.includes("too_many_requests")) {
    return "auth.error.rateLimited";
  }
  return "auth.error.generic";
};

export const getClerkErrorMessage = (
  error: ClerkAPIError,
  t: (key: TranslationKey) => string
) => {
  const key = getClerkErrorKey(error.code);
  if (key !== "auth.error.generic") return t(key);
  return error.longMessage || error.message || t(key);
};
