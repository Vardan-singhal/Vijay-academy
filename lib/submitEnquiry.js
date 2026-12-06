export async function submitEnquiry(type, fields) {
  let response;
  try {
    response = await fetch('/api/enquiries', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...fields, type }),
    });
  } catch {
    throw new Error('We could not connect. Please check your connection and try again.');
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || data?.ok !== true) {
    const error = new Error(data?.error || 'We could not send your message. Please try again.');
    error.fields = data?.fields;
    throw error;
  }
  return data;
}
