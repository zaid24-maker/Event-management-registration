export async function api(path, options = {}) {
  const headers = { ...options.headers };
  const requestOptions = {
    ...options,
    // Send httpOnly auth cookies on same-origin API requests.
    credentials: "include",
    headers,
  };

  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  if (isFormData) {
    delete headers["Content-Type"];
    requestOptions.body = options.body;
  } else if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    requestOptions.body = JSON.stringify(options.body);
  }

  const response = await fetch(path, requestOptions);
  const result = await response.json();

  if (!response.ok || result.success === false) {
    const error = new Error(result.message || "Request failed");
    error.errors = result.errors;
    error.status = response.status;
    throw error;
  }

  return result.data;
}
