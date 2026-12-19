export function buildRequest(dest, blob) {
  if (dest.type === 'imgur') {
    const body = new FormData(); body.append('image', blob);
    return { url: 'https://api.imgur.com/3/image',
      init: { method: 'POST', headers: { Authorization: `Client-ID ${dest.clientId}` }, body } };
  }
  const body = new FormData(); body.append('file', blob, 'imagem.png');
  return { url: dest.url, init: { method: 'POST', headers: { ...(dest.headers || {}) }, body } };
}
export function parseLink(dest, body) {
  const link = dest.type === 'imgur' ? body?.data?.link : body?.url;
  if (typeof link !== 'string' || !link) throw new Error('A resposta do servidor não trouxe um link.');
  return link;
}
