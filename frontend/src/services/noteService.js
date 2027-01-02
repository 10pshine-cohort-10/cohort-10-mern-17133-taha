const api = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

const request = async (endpoint, options = {}) => {
  const response = await fetch(`${api}/notes${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || "Something went wrong.");
  }
  return data;
};

export const getNotes = () => {
  return request("/");
};

export const createNote = (note) => {
  return request("/", {
    method: "POST",
    body: JSON.stringify(note),
  });
};

export const updateNote = (id, note) => {
  return request(`/${id}`, {
    method: "PUT",
    body: JSON.stringify(note),
  });
};

export const deleteNote = (id) => {
  return request(`/${id}`, {
    method: "DELETE",
  });
};

export const getNoteById = (id) => {
  return request(`/${id}`);
};