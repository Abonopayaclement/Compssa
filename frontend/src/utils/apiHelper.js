/**
 * Safely parse fetch responses and throw detailed errors.
 * This avoids cryptic "Unexpected end of JSON input" errors in the frontend.
 * @param {Response} response 
 * @returns {Promise<any>}
 */
export async function handleResponse(response) {
  const text = await response.text();
  let data;
  
  try {
    data = text ? JSON.parse(text) : {};
  } catch (err) {
    throw new Error(`Server returned an invalid response format (Status ${response.status})`);
  }
  
  if (!response.ok || data.status === 'error') {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }
  
  return data;
}
