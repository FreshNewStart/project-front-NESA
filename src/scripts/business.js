import { request } from './api.js';

export function createPaginationMeta(total, page, pageSize) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  return {
    page,
    pageSize,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
}

export function escapeHtml(value) {
  const node = document.createElement('span');
  node.textContent = value === null || value === undefined || value === '' ? '—' : String(value);
  return node.innerHTML;
}

export function formatBusinessDate(value) {
  return value ? new Date(value).toLocaleString() : '—';
}

export function preserveListParameters(url, params) {
  const next = new URL(url, window.location.origin);
  for (const [key, value] of Object.entries(params)) {
    if (value === null || value === undefined || value === '') next.searchParams.delete(key);
    else next.searchParams.set(key, String(value));
  }
  return `${next.pathname}${next.search}${next.hash}`;
}

export function debounce(callback, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => callback(...args), delay);
  };
}

export async function loadBusinessList(path, params = {}) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== null && value !== undefined && value !== '') search.set(key, String(value));
  }
  const separator = path.includes('?') ? '&' : '?';
  return request(`${path}${search.size ? `${separator}${search}` : ''}`);
}
