export const getApiErrorMessage = (
  error: unknown
): string => {
  if (typeof error === "object" && error !== null) {
    if ("status" in error) {
      if (error.status === "FETCH_ERROR") {
        return "Unable to connect to the server. Please try again.";
      }

      if ("data" in error) {
        const data = error.data;

        if (typeof data === "string") {
          return data;
        }

        if (
          typeof data === "object" &&
          data !== null
        ) {
          if (
            "message" in data &&
            typeof data.message === "string"
          ) {
            return data.message;
          }

          if (
            "error" in data &&
            typeof data.error === "string"
          ) {
            return data.error;
          }
        }
      }

      if (error.status === 401) {
        return "Invalid username or password.";
      }

      if (error.status === 403) {
        return "You do not have permission to access this workspace.";
      }

      if (error.status === 500) {
        return "Server error. Please try again later.";
      }
    }

    if (
      "message" in error &&
      typeof error.message === "string"
    ) {
      return error.message;
    }
  }

  return "Something went wrong. Please try again.";
};